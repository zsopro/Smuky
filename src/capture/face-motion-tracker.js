/**
 * Converts MediaPipe Face Landmarker output into a camera-relative head pose.
 * All inference inputs remain in the browser. The first accepted frontal frame
 * is the neutral reference; returned angles are relative to that reference.
 */
const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
const finite=v=>Number.isFinite(v);

function matrixFrom(value){
  const data=value?.data||value;
  if(!data||data.length!==16||Array.from(data).some(v=>!finite(Number(v))))return null;
  // MediaPipe transformation matrices are exposed as column-major 4x4 values.
  return Array.from(data,Number);
}
function rotationFrom(matrix){
  // Normalize the three basis columns to remove translation and scale.
  const x=[matrix[0],matrix[1],matrix[2]],y=[matrix[4],matrix[5],matrix[6]],z=[matrix[8],matrix[9],matrix[10]];
  const norm=v=>Math.hypot(...v)||1;
  return [x.map(v=>v/norm(x)),y.map(v=>v/norm(y)),z.map(v=>v/norm(z))];
}
function transposeMultiply(a,b){
  // a^T * b, both represented as three column vectors.
  const out=[];
  for(let row=0;row<3;row++)for(let col=0;col<3;col++)out[row*3+col]=a[row][0]*b[col][0]+a[row][1]*b[col][1]+a[row][2]*b[col][2];
  return out;
}
function eulerFromRotation(m){
  // Row-major relative rotation matrix; intrinsic XYZ decomposition.
  const pitch=Math.asin(clamp(-m[7],-1,1));
  const cp=Math.cos(pitch);
  const roll=Math.atan2(m[6],m[8]);
  const yaw=Math.atan2(m[1],m[4]);
  return {yaw:yaw*180/Math.PI,pitch:pitch*180/Math.PI,roll:roll*180/Math.PI};
}
function landmarkQuality(points){
  if(!Array.isArray(points)||points.length<468)return 0;
  const ids=[1,10,152,33,263,61,291,234,454];
  let valid=0;
  for(const id of ids){const p=points[id];if(p&&finite(p.x)&&finite(p.y)&&finite(p.z))valid++;}
  return valid/ids.length;
}
export function createFaceMotionTracker(){
  let neutral=null;
  return Object.freeze({
    reset(){neutral=null;},
    calibrate(result){
      const matrix=matrixFrom(result?.facialTransformationMatrixes?.[0]);
      const points=result?.faceLandmarks?.[0];
      if(!matrix||landmarkQuality(points)<1)return false;
      neutral=rotationFrom(matrix);
      return true;
    },
    update(result){
      const matrix=matrixFrom(result?.facialTransformationMatrixes?.[0]);
      const points=result?.faceLandmarks?.[0];
      const quality=landmarkQuality(points);
      if(!matrix||quality<1||!neutral)return Object.freeze({valid:false,quality:0,reason:!neutral?"calibration-required":"landmarks-unavailable"});
      const current=rotationFrom(matrix);
      const relative=transposeMultiply(neutral,current);
      const angles=eulerFromRotation(relative);
      const boxPoints=[points[10],points[152],points[234],points[454]];
      const xs=boxPoints.map(p=>p.x),ys=boxPoints.map(p=>p.y);
      const box={left:Math.min(...xs),right:Math.max(...xs),top:Math.min(...ys),bottom:Math.max(...ys)};
      const width=box.right-box.left,height=box.bottom-box.top;
      if(width<.12||height<.12)return Object.freeze({valid:false,quality,reason:"face-too-small"});
      return Object.freeze({valid:true,quality,yaw:angles.yaw,pitch:angles.pitch,roll:angles.roll,faceWidth:width,faceHeight:height});
    }
  });
}

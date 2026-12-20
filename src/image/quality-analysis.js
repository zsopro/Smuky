/**
 * Deterministic, local-only photo quality checks.
 * These metrics assess capture usability, not identity or beauty.
 */
export function analyzeCapture(imageData) {
  const { data, width, height } = imageData || {};
  if (!data || !width || !height || data.length !== width * height * 4) {
    throw new TypeError("A valid ImageData object is required.");
  }
  let sum = 0, sumSq = 0, edgeEnergy = 0, count = 0;
  const gray = new Float32Array(width * height);
  for (let i = 0, p = 0; i < data.length; i += 4, p++) {
    const y = 0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2];
    gray[p] = y; sum += y; sumSq += y * y;
  }
  const mean = sum / gray.length;
  const variance = Math.max(0, sumSq / gray.length - mean * mean);
  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      const i = y * width + x;
      const lap = gray[i - width] + gray[i + width] + gray[i - 1] + gray[i + 1] - 4 * gray[i];
      edgeEnergy += lap * lap; count++;
    }
  }
  const sharpness = count ? edgeEnergy / count : 0;
  const brightness = mean / 255;
  const contrast = Math.sqrt(variance) / 128;
  const scoreBrightness = Math.max(0, 1 - Math.abs(brightness - 0.52) / 0.52);
  const scoreContrast = Math.min(1, contrast / 0.35);
  const scoreSharpness = Math.min(1, sharpness / 180);
  const score = Math.round((scoreBrightness * 0.35 + scoreContrast * 0.2 + scoreSharpness * 0.45) * 100);
  const feedback = [];
  if (brightness < 0.22) feedback.push("Kevés a fény: fordulj világosabb hely felé.");
  else if (brightness > 0.88) feedback.push("Túl erős a fény: kerüld a közvetlen ellenfényt.");
  if (sharpness < 18) feedback.push("A kép életlennek tűnik: tartsd stabilan a telefont.");
  if (contrast < 0.08) feedback.push("Túl alacsony a kontraszt: válassz egyenletesebb megvilágítást.");
  if (!feedback.length) feedback.push("A kép fény- és élességi értékei megfelelőek.");
  return Object.freeze({ score, brightness, contrast, sharpness, feedback, passed: score >= 55 && brightness >= 0.16 && brightness <= 0.94 && sharpness >= 8 });
}

const ALLOWED_IMAGE_EXTENSIONS = ['png', 'jpg', 'jpeg', 'gif'];
const ALLOWED_ICON_EXTENSIONS = ['png', 'jpg', 'jpeg', 'gif', 'svg'];

export function readThankYouMediaFile(file) {
  return new Promise((resolve, reject) => {
    if (!file) {
      reject(new Error('No file selected.'));
      return;
    }

    const ext = file.name.split('.').pop()?.toLowerCase() || '';

    if (ext === 'json' || file.type === 'application/json') {
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(String(reader.result));
          const hasValidLayers =
            Array.isArray(parsed?.layers) &&
            parsed.layers.length > 0 &&
            parsed.layers.every((layer) => layer && typeof layer === 'object');
          if (!parsed || typeof parsed !== 'object' || !hasValidLayers) {
            reject(new Error('Invalid Lottie JSON file. Expected a valid Lottie animation schema.'));
            return;
          }
          resolve({
            type: 'lottie',
            name: file.name,
            dataUrl: null,
            lottieData: parsed,
          });
        } catch {
          reject(new Error('Could not parse JSON file as Lottie animation.'));
        }
      };
      reader.onerror = () => reject(new Error('Failed to read Lottie file.'));
      reader.readAsText(file);
      return;
    }

    if (ALLOWED_IMAGE_EXTENSIONS.includes(ext)) {
      if (file.size > 3 * 1024 * 1024) {
        reject(new Error('Image exceeds 3 MB limit for local browser storage.'));
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        resolve({
          type: 'image',
          name: file.name,
          dataUrl: String(reader.result),
          lottieData: null,
        });
      };
      reader.onerror = () => reject(new Error('Failed to read image file.'));
      reader.readAsDataURL(file);
      return;
    }

    reject(new Error('Unsupported file format. Please upload PNG, JPG, JPEG, GIF, or Lottie (.json).'));
  });
}

export function readCustomIconFile(file) {
  return new Promise((resolve, reject) => {
    if (!file) {
      reject(new Error('No icon file selected.'));
      return;
    }
    const ext = file.name.split('.').pop()?.toLowerCase() || '';
    if (!ALLOWED_ICON_EXTENSIONS.includes(ext)) {
      reject(new Error('Unsupported icon format. Upload SVG, PNG, JPG, JPEG, or GIF.'));
      return;
    }
    if (file.size > 1024 * 1024) {
      reject(new Error('Icon file must be under 1 MB.'));
      return;
    }
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Failed to read icon file.'));
    reader.readAsDataURL(file);
  });
}

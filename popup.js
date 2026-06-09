const CLOUDINARY_CLOUD_NAME = 'dmmmgimwt';
const CLOUDINARY_UPLOAD_PRESET = 'kd_upload';
const fileInput = document.getElementById('fileInput');
const uploadBtn = document.getElementById('uploadBtn');
const copyBtn = document.getElementById('copyBtn');
const status = document.getElementById('status');
const linkInput = document.getElementById('linkInput');
const loadingOverlay = document.getElementById('loadingOverlay');

function setLoading(isLoading) {
  if (isLoading) {
    loadingOverlay.classList.remove('hidden');
    uploadBtn.disabled = true;
    copyBtn.disabled = true;
    uploadBtn.textContent = 'Uploading...';
    status.textContent = 'Uploading to Cloudinary...';
  } else {
    loadingOverlay.classList.add('hidden');
    uploadBtn.disabled = false;
    uploadBtn.textContent = 'Upload Video';
    copyBtn.disabled = !linkInput.value;
  }
}

uploadBtn.onclick = async () => {
  const file = fileInput.files[0];
  if (!file) {
    status.textContent = 'Select a video';
    return;
  }

  setLoading(true);

  try {
    const form = new FormData();
    form.append('file', file);
    form.append('upload_preset', CLOUDINARY_UPLOAD_PRESET);

    const res = await fetch(
      `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/video/upload`,
      { method: 'POST', body: form }
    );

    const data = await res.json();

    if (!res.ok) {
      const message = data.error?.message || `Cloudinary upload failed with status ${res.status}`;
      throw new Error(message);
    }

    const secureUrl = data.secure_url || data.url || '';
    linkInput.value = secureUrl;
    chrome.storage.local.set({ cloudinaryLink: linkInput.value });
    copyBtn.disabled = !linkInput.value;

    if (linkInput.value) {
      status.textContent = 'Upload complete';
    } else {
      throw new Error('Upload succeeded but Cloudinary did not return a valid URL.');
    }
  } catch (err) {
    console.error(err);
    status.textContent = `Upload failed: ${err.message || 'Please try again.'}`;
    copyBtn.disabled = true;
  } finally {
    setLoading(false);
  }
};

copyBtn.onclick = async () => {
  if (!linkInput.value) {
    status.textContent = 'No link available to copy.';
    return;
  }

  try {
    await navigator.clipboard.writeText(linkInput.value);
    status.textContent = 'Link copied';
  } catch (err) {
    console.error(err);
    status.textContent = 'Failed to copy link.';
  }
};


// Saves a file in the browser's downloads
export function saveBlob(blob, fileName) {
  const href = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = href;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(href), 1000);
}

// Downloads a stored report from its cloud link
export async function downloadFromUrl(url, fileName) {
  try {
    const res = await fetch(url);
    saveBlob(await res.blob(), fileName);
  } catch {
    window.open(url, "_blank");
  }
}
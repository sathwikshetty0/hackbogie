const formats = {
  ppt: "application/vnd.ms-powerpoint",
  pptx: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  pdf: "application/pdf",
};
export async function presentation(file: File) {
  const ext = file.name.split(".").pop()?.toLowerCase() as keyof typeof formats;
  if (!Object.hasOwn(formats, ext) || !file.name.includes("."))
    throw Error("Choose a PPT, PPTX or PDF file.");
  if (file.size > 10 * 1024 * 1024)
    throw Error("Your file exceeds the 10 MB limit.");
  const content = new Uint8Array(await file.arrayBuffer());
  const starts = (bytes: number[]) => bytes.every((v, i) => content[i] === v);
  const valid =
    ext === "pdf"
      ? starts([37, 80, 68, 70, 45])
      : ext === "ppt"
        ? starts([208, 207, 17, 224, 161, 177, 26, 225]) &&
          new TextDecoder("utf-16le")
            .decode(content)
            .includes("PowerPoint Document")
        : starts([80, 75, 3, 4]) &&
          new TextDecoder().decode(content).includes("ppt/presentation.xml");
  if (!valid)
    throw Error(
      "The file doesn't match its format. Export your slides again and retry.",
    );
  return { ext, type: formats[ext] };
}
export function localDeck(id: string, file?: File) {
  return new Promise<File | undefined>((resolve, reject) => {
    const request = indexedDB.open("hack-bogie-presentations", 1);
    request.onupgradeneeded = () => request.result.createObjectStore("files");
    request.onerror = () => reject(request.error);
    request.onsuccess = () => {
      const storage = request.result;
      const tx = storage.transaction("files", file ? "readwrite" : "readonly");
      const files = tx.objectStore("files");
      const result = file ? files.put(file, id) : files.get(id);
      tx.oncomplete = () => {
        storage.close();
        resolve(file ? file : result.result);
      };
      tx.onabort = () => {
        storage.close();
        reject(tx.error);
      };
    };
  });
}

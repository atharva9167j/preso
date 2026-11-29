import { pptxToHtml } from '@jvmr/pptx-to-html';

export const convertPptxToHtml = async (buffer: ArrayBuffer): Promise<string[]> => {
  try {
    const slidesHtml = await pptxToHtml(buffer, {
      width: 1920,
      height: 1080,
      scaleToFit: true,
      letterbox: false
    });
    return slidesHtml;
  } catch (err) {
    console.error("Failed to parse PPTX:", err);
    throw new Error("Unable to parse the PPTX template.");
  }
};

export const extractTextFromHtml = (html: string): string => {
  const temp = document.createElement("div");
  temp.innerHTML = html;
  return temp.textContent || temp.innerText || "";
};

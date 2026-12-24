// PDF di una pagina con una sola immagine JPEG, scritto a mano: niente librerie (spec §49 R-TCK-10).
/** jpeg: Uint8Array · w, h: pixel dell'immagine · width: larghezza della pagina in punti */
export function imagePdf(jpeg, w, h, title, width = 720) {
  const enc = new TextEncoder(), parts = [], at = [];
  let size = 0;
  const put = (x) => { const b = typeof x === "string" ? enc.encode(x) : x; parts.push(b); size += b.length; };
  const obj = (n, head, data) => {
    at[n] = size;
    put(`${n} 0 obj\n${head}\n`);
    if (data) { put("stream\n"); put(data); put("\nendstream\n"); }
    put("endobj\n");
  };
  const height = +((width * h) / w).toFixed(2);
  const page = enc.encode(`q ${width} 0 0 ${height} 0 0 cm /T Do Q`);
  // titolo in UTF-16, così regge accenti e thailandese
  const hex = "FEFF" + Array.from({ length: title.length }, (_, i) => title.charCodeAt(i).toString(16).padStart(4, "0")).join("");
  put("%PDF-1.4\n");
  put(new Uint8Array([37, 226, 227, 207, 211, 10]));
  obj(1, "<< /Type /Catalog /Pages 2 0 R /ViewerPreferences << /DisplayDocTitle true >> >>");
  obj(2, "<< /Type /Pages /Kids [3 0 R] /Count 1 >>");
  obj(3, `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${width} ${height}] /Resources << /XObject << /T 4 0 R >> >> /Contents 5 0 R >>`);
  obj(4, `<< /Type /XObject /Subtype /Image /Width ${w} /Height ${h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpeg.length} >>`, jpeg);
  obj(5, `<< /Length ${page.length} >>`, page);
  obj(6, `<< /Title <${hex}> >>`);
  const xref = size;
  put(`xref\n0 7\n0000000000 65535 f \n${at.slice(1).map((n) => String(n).padStart(10, "0") + " 00000 n \n").join("")}`);
  put(`trailer\n<< /Size 7 /Root 1 0 R /Info 6 0 R >>\nstartxref\n${xref}\n%%EOF\n`);
  return new Blob(parts, { type: "application/pdf" });
}

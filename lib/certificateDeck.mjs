export function certificateField(certificate, otherLabel) {
  const label = certificate.field?.trim() || otherLabel;
  return { key: label.toLowerCase(), label };
}

export function certificateFields(certificates, otherLabel) {
  return [...new Map(certificates.map((certificate) => {
    const { key, label } = certificateField(certificate, otherLabel);
    return [key, label];
  })).entries()];
}

export function adjacentCertificate(index, step, length) {
  return length < 2 ? 0 : (index + step + length) % length;
}

export function swipeStep(offset, velocity, width) {
  const enoughDistance = Math.abs(offset) >= Math.min(115, width * .25);
  const deliberateFlick = Math.abs(offset) >= 16 && Math.abs(velocity) >= 430;
  if (!enoughDistance && !deliberateFlick) return 0;
  return (enoughDistance ? offset : velocity) < 0 ? 1 : -1;
}

export function certificateSheets(certificates) {
  return certificates.flatMap((credential) => {
    const main = { credential, image: credential.image, appendix: false };
    return credential.appendixImage ? [main, { credential, image: credential.appendixImage, appendix: true }] : [main];
  });
}

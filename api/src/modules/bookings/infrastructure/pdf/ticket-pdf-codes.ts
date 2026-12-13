import bwipjs from 'bwip-js';
import QRCode from 'qrcode';

/** The QR the traveller scans at the airport, encoding the booking reference. */
export function generateQrCode(reference: string): Promise<Buffer> {
  return QRCode.toBuffer(reference, { width: 160, margin: 1 });
}

/** A Code 128 barcode of the reference, for scanners that do not read QR codes. */
export function generateBarcode(reference: string): Promise<Buffer> {
  return bwipjs.toBuffer({
    bcid: 'code128',
    text: reference,
    scale: 3,
    height: 12,
    includetext: false,
  });
}

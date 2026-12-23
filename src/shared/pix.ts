// Standard EMVCo / Banco Central do Brasil Pix BR Code ("Copia e Cola") generator

function tlv(id: string, value: string): string {
  const len = String(value.length).padStart(2, '0');
  return `${id}${len}${value}`;
}

function normalizeAscii(input: string, maxLen: number): string {
  return input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^A-Za-z0-9 ]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .toUpperCase()
    .slice(0, maxLen);
}

function crc16Ccitt(payload: string): string {
  let crc = 0xffff;
  for (let i = 0; i < payload.length; i++) {
    crc ^= payload.charCodeAt(i) << 8;
    for (let j = 0; j < 8; j++) {
      if ((crc & 0x8000) !== 0) {
        crc = ((crc << 1) ^ 0x1021) & 0xffff;
      } else {
        crc = (crc << 1) & 0xffff;
      }
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, '0');
}

export function buildPixBrCode(params: {
  pixKey: string;
  receiverName: string;
  city: string;
  amount: number;
  txid: string;
}): string {
  const key = params.pixKey.trim();
  const merchantName = normalizeAscii(params.receiverName || 'CLUBE NOITE', 25) || 'CLUBE NOITE';
  const merchantCity = normalizeAscii(params.city || 'SAO PAULO', 15) || 'SAO PAULO';
  const cleanTxid =
    params.txid.replace(/[^A-Za-z0-9]/g, '').toUpperCase().slice(0, 25) || 'CLUBENOITE';

  const merchantAccountInfo = tlv(
    '26',
    tlv('00', 'br.gov.bcb.pix') + tlv('01', key)
  );

  const amountStr = Number.isFinite(params.amount) && params.amount > 0
    ? params.amount.toFixed(2)
    : '';

  const additionalData = tlv('62', tlv('05', cleanTxid));

  const body =
    tlv('00', '01') +
    tlv('01', '12') +
    merchantAccountInfo +
    tlv('52', '0000') +
    tlv('53', '986') +
    (amountStr ? tlv('54', amountStr) : '') +
    tlv('58', 'BR') +
    tlv('59', merchantName) +
    tlv('60', merchantCity) +
    additionalData +
    '6304';

  return body + crc16Ccitt(body);
}

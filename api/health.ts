import { checkBusinessHours, formatVNTimestamp } from '../src/lib/time.ts';

export default function handler(req: any, res: any) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  const businessHoursState = checkBusinessHours();
  return res.status(200).json({
    status: 'ok',
    time: formatVNTimestamp(),
    businessHours: businessHoursState,
  });
}

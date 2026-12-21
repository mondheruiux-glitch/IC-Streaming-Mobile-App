import { useNavigate } from 'react-router-dom';
import { ScreenHeader } from '../components/ui/primitives';

export default function Account() {
  const nav = useNavigate();
  return (
    <div className="min-h-full pb-12">
      <ScreenHeader title="Account" />
      <div className="px-4 pt-2">
        <div className="rounded-lg bg-card p-5">
          <p className="text-[17px] font-semibold">Accounts aren’t available yet</p>
          <p className="mt-2 text-[14px] leading-6 text-soft">
            My List, reminders and preferences are saved on this device.
          </p>
        </div>
        <button type="button" onClick={() => nav('/donate')} className="pressable mt-6 h-12 w-full rounded-full bg-white text-[15px] font-semibold text-ink">Donate</button>
      </div>
    </div>
  );
}

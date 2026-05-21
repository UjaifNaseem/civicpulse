import { Link } from 'react-router-dom';
import { ClipboardList, Users, CheckCircle } from 'lucide-react';

export default function About() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12">
      <h1 className="text-3xl font-bold text-navy mb-4">About CivicPulse</h1>
      <p className="text-lg text-[#6B7280] mb-12">
        CivicPulse helps residents report neighbourhood issues and follow them through to
        resolution — with transparency and community verification built in.
      </p>

      <section id="how" className="scroll-mt-24">
        <h2 className="text-xl font-bold text-navy mb-6">How CivicPulse works</h2>
        <div className="grid md:grid-cols-3 gap-8">
          <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
            <ClipboardList className="w-10 h-10 text-primary mb-4" />
            <h3 className="font-semibold text-navy mb-2">1. Report</h3>
            <p className="text-sm text-[#6B7280]">
              Submit a clear description, category, and photos. Add your address manually — no maps
              required.
            </p>
          </div>
          <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
            <Users className="w-10 h-10 text-primary mb-4" />
            <h3 className="font-semibold text-navy mb-2">2. Verify</h3>
            <p className="text-sm text-[#6B7280]">
              Neighbours can confirm legitimate reports. Multiple confirmations help surface what
              matters most.
            </p>
          </div>
          <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
            <CheckCircle className="w-10 h-10 text-primary mb-4" />
            <h3 className="font-semibold text-navy mb-2">3. Resolve</h3>
            <p className="text-sm text-[#6B7280]">
              Administrators update status and notes so everyone can see progress from pending to
              resolved.
            </p>
          </div>
        </div>
      </section>

      <section className="mt-16">
        <h2 className="text-xl font-bold text-navy mb-4">Our mission</h2>
        <p className="text-[#374151] leading-relaxed">
          We believe civic infrastructure improves when citizens have a simple, trustworthy channel
          to report problems and when teams can prioritise with community signal — not noise. CivicPulse
          is built to strengthen that loop, one report at a time.
        </p>
        <Link
          to="/report"
          className="inline-flex mt-8 px-6 py-3 rounded-xl bg-primary text-white font-semibold hover:bg-primary/90"
        >
          Report an issue
        </Link>
      </section>
    </div>
  );
}

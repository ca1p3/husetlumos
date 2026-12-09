import { Calendar, Clock, Gift } from "lucide-react";
import { Card } from "@/components/ui/card";
import { SANTA_VISIT, shouldShowSantaVisit } from "@/lib/specialEvents";

interface SpecialEventNoticeProps {
  className?: string;
}

const SpecialEventNotice = ({ className = "" }: SpecialEventNoticeProps) => {
  if (!shouldShowSantaVisit()) return null;

  return (
    <section className={className} aria-labelledby="santa-visit-heading">
      <Card className="relative overflow-hidden bg-christmas-gold/10 backdrop-blur-sm border-2 border-christmas-gold/40 p-6 md:p-8 text-center">
        <div className="flex justify-center mb-4">
          <div className="relative">
            <Gift className="w-12 h-12 text-christmas-gold animate-gentle-glow christmas-glow" />
            <Calendar className="absolute -right-3 -bottom-2 w-6 h-6 text-christmas" />
          </div>
        </div>
        <p className="text-sm font-semibold uppercase tracking-wider text-christmas-gold mb-2">
          Specialevent · Lördag 12 december
        </p>
        <h2 id="santa-visit-heading" className="text-2xl md:text-3xl font-bold text-christmas-gold mb-4">
          Tomten kommer på besök!
        </h2>
        <p className="text-foreground mb-4">
          Den här dagen ställs de ordinarie showerna in. Kom och hälsa på tomten och upplev en speciell julshow tillsammans med oss!
        </p>
        <div className="inline-flex items-center justify-center gap-2 rounded-full border border-christmas-gold/40 bg-background/30 px-4 py-2 text-christmas-gold font-semibold">
          <Clock className="w-5 h-5" />
          <span>En show kl {SANTA_VISIT.startTime} · {SANTA_VISIT.durationMinutes} minuter</span>
        </div>
      </Card>
    </section>
  );
};

export default SpecialEventNotice;

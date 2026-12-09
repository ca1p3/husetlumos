import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Calendar, Clock } from "lucide-react";
import { fppGet } from "@/lib/fpp";
import { withSantaVisitOverride, type SchedulePlaylistItem } from "@/lib/specialEvents";

type PlaylistItem = SchedulePlaylistItem;

const Schedule = () => {
  const [schedule, setSchedule] = useState<PlaylistItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [livePlaylist, setLivePlaylist] = useState<string>("");

  useEffect(() => {
    const fetchSchedule = async () => {
      try {
        const data = await fppGet<PlaylistItem[]>('schedule');
        try {
          const st = await fppGet<any>('fppd/status');
          setLivePlaylist(st?.status_name === 'playing' ? (st.current_playlist?.playlist ?? '') : '');
        } catch { setLivePlaylist(''); }
        
        if (Array.isArray(data)) {
          setSchedule(data);
        }
        setLoading(false);
      } catch (error) {
        console.error('Failed to fetch schedule:', error);
        setLoading(false);
      }
    };

    fetchSchedule();
    const interval = setInterval(fetchSchedule, 15000);
    
    return () => clearInterval(interval);
  }, []);

  const pad = (n: number) => String(n).padStart(2, "0");
  const todayStr = (() => {
    const d = new Date();
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  })();

  // FPP day codes: 0-6 = Sun-Sat, 7 = every day, 8 = weekdays, 9 = weekends,
  // 10 = Mon/Wed/Fri, 11 = Tue/Thu, 12 = Sun-Thu, 13 = Fri/Sat
  const matchesDay = (code: number, weekday: number): boolean => {
    if (code >= 0 && code <= 6) return code === weekday;
    switch (code) {
      case 7: return true;
      case 8: return weekday >= 1 && weekday <= 5;
      case 9: return weekday === 0 || weekday === 6;
      case 10: return [1, 3, 5].includes(weekday);
      case 11: return [2, 4].includes(weekday);
      case 12: return weekday <= 4;
      case 13: return weekday === 5 || weekday === 6;
      default: return true;
    }
  };

  const isClock = (t: string) => /^\d{1,2}:\d{2}/.test(t);
  const timeLabel = (t: string) => {
    if (isClock(t)) return t.slice(0, 5);
    if (/sunset/i.test(t)) return "Solnedgång";
    if (/sunrise/i.test(t)) return "Soluppgång";
    if (/dusk/i.test(t)) return "Skymning";
    if (/dawn/i.test(t)) return "Gryning";
    return t;
  };
  const toMinutes = (t: string) => {
    if (!isClock(t)) return null;
    const [h, m] = t.split(":").map(Number);
    return h * 60 + m;
  };
  const nowMinutes = () => { const d = new Date(); return d.getHours() * 60 + d.getMinutes(); };

  // "Live" comes from what the player is actually playing, not from the schedule times.
  const isCurrentShow = (item: PlaylistItem): boolean =>
    !!livePlaylist && item.playlist.trim() === livePlaylist.trim();
  const isUpcoming = (item: PlaylistItem): boolean => {
    const s = toMinutes(item.startTime);
    return s !== null && s > nowMinutes();
  };

  // Spellistor som spelas varje dag (t.ex. Tomteverkstaden) syns inte i schemat –
  // de visas i live-baren när de faktiskt spelas.
  const isDaily = (item: PlaylistItem): boolean => (item.day ?? 7) === 7;

  const dateStr = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const itemsForDate = (d: Date): PlaylistItem[] => {
    const ds = dateStr(d);
    const regularItems = schedule
      .filter(i => i.enabled === 1 && !isDaily(i) &&
        (!i.startDate || i.startDate <= ds) &&
        (!i.endDate || i.endDate >= ds) &&
        matchesDay(i.day ?? 7, d.getDay()))
      .sort((a, b) => (toMinutes(a.startTime) ?? 9999) - (toMinutes(b.startTime) ?? 9999));

    return withSantaVisitOverride(ds, regularItems);
  };
  // Today plus the next few days that have scheduled playlists.
  const getDays = (): { date: Date; items: PlaylistItem[] }[] => {
    const days: { date: Date; items: PlaylistItem[] }[] = [];
    for (let i = 0; i < 60 && days.length < 3; i++) {
      const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + i);
      const items = itemsForDate(d);
      if (items.length) days.push({ date: d, items });
    }
    return days;
  };
  const dayLabel = (d: Date) => {
    if (dateStr(d) === todayStr) return "Idag";
    const t = new Date(); t.setDate(t.getDate() + 1);
    if (dateStr(d) === dateStr(t)) return "Imorgon";
    return d.toLocaleDateString("sv-SE", { weekday: "long", day: "numeric", month: "long" });
  };

  if (loading) {
    return (
      <Card className="bg-card/80 backdrop-blur-sm">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="w-5 h-5" />
            Schema
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground text-sm">Laddar schema...</p>
        </CardContent>
      </Card>
    );
  }

  if (schedule.length === 0) {
    return (
      <Card className="bg-card/80 backdrop-blur-sm">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="w-5 h-5" />
            Schema
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground text-sm">Inget schema tillgängligt för tillfället.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="bg-card/80 backdrop-blur-sm">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Calendar className="w-5 h-5" />
          Schema
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-2">
        {getDays().length === 0 && (
          <p className="text-muted-foreground text-sm">Inga kommande spellistor schemalagda.</p>
        )}
        {getDays().flatMap(({ date, items }) => items.map((item, index) => {
          const isToday = dateStr(date) === todayStr;
          const isCurrent = isToday && isCurrentShow(item);
          const upcoming = !isToday || isUpcoming(item);
          return (
            <div
              key={`${dateStr(date)}-${index}`}
              className={`p-3 rounded-lg border ${
                isCurrent ? 'bg-primary/10 border-primary' : upcoming ? 'bg-accent/10 border-accent' : 'bg-background/50 border-border'
              }`}
            >
              <div className="flex items-start justify-between">
                <div>
                  <div className="font-medium text-sm">{item.playlist}</div>
                  <div className="flex items-center gap-1 text-xs text-muted-foreground mt-1 capitalize">
                    <Clock className="w-3 h-3" />
                    {dayLabel(date)} {timeLabel(item.startTime)}
                  </div>
                </div>
                {isCurrent && <span className="text-xs font-semibold text-primary">PÅGÅR</span>}
                {upcoming && !isCurrent && <span className="text-xs font-semibold text-accent">KOMMANDE</span>}
              </div>
            </div>
          );
        }))}
      </CardContent>
    </Card>
  );
};

export default Schedule;

import { useState } from "react";
import { useListMeetings, useCreateMeeting, useUpdateMeeting } from "@workspace/api-client-react";
import { Plus, X, Calendar, Video, MapPin, Users } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const STATUS_COLORS: Record<string, string> = {
  scheduled: "bg-blue-100 text-blue-700",
  completed: "bg-green-100 text-green-700",
  cancelled: "bg-red-100 text-red-700",
};

export default function Meetings() {
  const { data: meetings, isLoading, refetch } = useListMeetings();
  const createMeeting = useCreateMeeting();
  const updateMeeting = useUpdateMeeting();
  const { toast } = useToast();
  const [showNew, setShowNew] = useState(false);
  const [form, setForm] = useState({ title: "", description: "", startTime: "", endTime: "", type: "virtual", location: "", meetingLink: "", organizer: "", relatedTo: "" });

  const sorted = [...(meetings ?? [])].sort((a, b) => new Date(a.startTime ?? "").getTime() - new Date(b.startTime ?? "").getTime());
  const upcoming = sorted.filter(m => m.status === "scheduled");
  const past = sorted.filter(m => m.status !== "scheduled");

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createMeeting.mutateAsync({ data: { ...form, attendees: [], status: "scheduled" } });
      setShowNew(false);
      setForm({ title: "", description: "", startTime: "", endTime: "", type: "virtual", location: "", meetingLink: "", organizer: "", relatedTo: "" });
      refetch();
      toast({ title: "Meeting scheduled" });
    } catch { toast({ title: "Error", variant: "destructive" }); }
  };

  const handleStatus = async (id: number, status: string) => {
    try {
      await updateMeeting.mutateAsync({ id, data: { status } });
      refetch();
    } catch { toast({ title: "Error", variant: "destructive" }); }
  };

  const MeetingCard = ({ meeting }: { meeting: typeof meetings extends (infer T)[] | undefined ? T : never }) => {
    if (!meeting) return null;
    const start = meeting.startTime ? new Date(meeting.startTime) : null;
    const end = meeting.endTime ? new Date(meeting.endTime) : null;
    const attendees = Array.isArray(meeting.attendees) ? meeting.attendees as string[] : [];
    return (
      <div className="bg-card border border-card-border rounded-xl p-4 hover:shadow-sm transition-shadow" data-testid={`meeting-card-${meeting.id}`}>
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-foreground text-sm leading-tight">{meeting.title}</h3>
            {meeting.description && <p className="text-muted-foreground text-xs mt-1 line-clamp-1">{meeting.description}</p>}
          </div>
          <div className="flex items-center gap-2 flex-shrink-0">
            {meeting.type === "virtual" ? <Video size={14} className="text-blue-500" /> : <MapPin size={14} className="text-green-500" />}
            <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${STATUS_COLORS[meeting.status ?? "scheduled"]}`}>{meeting.status}</span>
          </div>
        </div>
        <div className="space-y-1.5">
          {start && (
            <div className="flex items-center gap-2 text-muted-foreground text-xs">
              <Calendar size={12} />
              <span>{start.toLocaleDateString()} {start.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</span>
              {end && <><span>–</span><span>{end.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</span></>}
            </div>
          )}
          {(meeting.location || meeting.meetingLink) && (
            <div className="flex items-center gap-2 text-muted-foreground text-xs">
              {meeting.type === "virtual" ? <Video size={12} /> : <MapPin size={12} />}
              <span className="truncate">{meeting.location || meeting.meetingLink}</span>
            </div>
          )}
          {meeting.organizer && <div className="flex items-center gap-2 text-muted-foreground text-xs"><Users size={12} /><span>By {meeting.organizer}</span></div>}
          {attendees.length > 0 && (
            <div className="flex flex-wrap gap-1 mt-2">
              {attendees.slice(0, 3).map((a, i) => <span key={i} className="text-xs bg-muted text-muted-foreground px-1.5 py-0.5 rounded">{a}</span>)}
              {attendees.length > 3 && <span className="text-xs text-muted-foreground">+{attendees.length - 3} more</span>}
            </div>
          )}
        </div>
        {meeting.status === "scheduled" && (
          <div className="flex gap-2 mt-3">
            {meeting.meetingLink && <a href={meeting.meetingLink} target="_blank" rel="noreferrer" className="flex-1 text-xs py-1.5 bg-primary text-primary-foreground rounded-lg text-center hover:bg-primary/90 transition-colors" data-testid={`button-join-meeting-${meeting.id}`}>Join Meeting</a>}
            <button onClick={() => handleStatus(meeting.id!, "completed")} className="flex-1 text-xs py-1.5 border border-border rounded-lg text-foreground hover:bg-muted transition-colors" data-testid={`button-complete-meeting-${meeting.id}`}>Mark Complete</button>
            <button onClick={() => handleStatus(meeting.id!, "cancelled")} className="text-xs py-1.5 px-3 border border-border rounded-lg text-red-600 hover:bg-red-50 transition-colors">Cancel</button>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Meetings</h1>
          <p className="text-muted-foreground text-sm mt-1">{upcoming.length} upcoming · {past.length} past</p>
        </div>
        <button onClick={() => setShowNew(true)} className="flex items-center gap-2 bg-primary hover:bg-primary/90 text-primary-foreground px-4 py-2 rounded-lg text-sm font-medium transition-colors" data-testid="button-new-meeting">
          <Plus size={16} /> Schedule Meeting
        </button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[{label:"Upcoming",count:upcoming.length,color:"text-blue-600"},{label:"Total",count:meetings?.length ?? 0,color:"text-foreground"},{label:"Virtual",count:(meetings??[]).filter(m=>m.type==="virtual").length,color:"text-purple-600"},{label:"In-person",count:(meetings??[]).filter(m=>m.type==="in-person").length,color:"text-green-600"}].map(s => (
          <div key={s.label} className="bg-card border border-card-border rounded-xl p-4"><p className="text-muted-foreground text-xs mb-1">{s.label}</p><p className={`text-2xl font-bold ${s.color}`}>{s.count}</p></div>
        ))}
      </div>

      {isLoading ? (
        <div className="space-y-3">{[...Array(4)].map((_, i) => <div key={i} className="h-32 bg-muted rounded-xl animate-pulse" />)}</div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div>
            <h2 className="text-foreground font-semibold text-sm mb-3 uppercase tracking-wide text-muted-foreground">Upcoming Meetings</h2>
            <div className="space-y-3">
              {upcoming.length === 0 ? (
                <div className="text-center py-8 bg-card border border-dashed border-border rounded-xl text-muted-foreground"><Calendar size={28} className="mx-auto mb-2 opacity-30" /><p className="text-sm">No upcoming meetings</p></div>
              ) : upcoming.map(m => <MeetingCard key={m.id} meeting={m as any} />)}
            </div>
          </div>
          <div>
            <h2 className="text-foreground font-semibold text-sm mb-3 uppercase tracking-wide text-muted-foreground">Past Meetings</h2>
            <div className="space-y-3">
              {past.length === 0 ? (
                <div className="text-center py-8 bg-card border border-dashed border-border rounded-xl text-muted-foreground"><p className="text-sm">No past meetings</p></div>
              ) : past.map(m => <MeetingCard key={m.id} meeting={m as any} />)}
            </div>
          </div>
        </div>
      )}

      {showNew && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-card border border-card-border rounded-xl p-6 w-full max-w-md shadow-xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-bold text-foreground">Schedule Meeting</h2>
              <button onClick={() => setShowNew(false)} className="text-muted-foreground hover:text-foreground"><X size={18} /></button>
            </div>
            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="text-xs font-medium text-foreground mb-1 block">Title *</label>
                <input type="text" required value={form.title} onChange={e => setForm(p => ({ ...p, title: e.target.value }))} className="w-full px-3 py-2 text-sm border border-border rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary" placeholder="Meeting title" data-testid="input-meeting-title" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-medium text-foreground mb-1 block">Start *</label>
                  <input type="datetime-local" required value={form.startTime} onChange={e => setForm(p => ({ ...p, startTime: e.target.value }))} className="w-full px-3 py-2 text-sm border border-border rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary" data-testid="input-meeting-start" />
                </div>
                <div>
                  <label className="text-xs font-medium text-foreground mb-1 block">End</label>
                  <input type="datetime-local" value={form.endTime} onChange={e => setForm(p => ({ ...p, endTime: e.target.value }))} className="w-full px-3 py-2 text-sm border border-border rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-medium text-foreground mb-1 block">Type</label>
                  <select value={form.type} onChange={e => setForm(p => ({ ...p, type: e.target.value }))} className="w-full px-3 py-2 text-sm border border-border rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary">
                    <option value="virtual">Virtual</option>
                    <option value="in-person">In-Person</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-medium text-foreground mb-1 block">Organizer</label>
                  <input type="text" value={form.organizer} onChange={e => setForm(p => ({ ...p, organizer: e.target.value }))} className="w-full px-3 py-2 text-sm border border-border rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary" placeholder="Your name" />
                </div>
              </div>
              {form.type === "virtual" ? (
                <div><label className="text-xs font-medium text-foreground mb-1 block">Meeting Link</label><input type="url" value={form.meetingLink} onChange={e => setForm(p => ({ ...p, meetingLink: e.target.value }))} className="w-full px-3 py-2 text-sm border border-border rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary" placeholder="https://meet.google.com/..." /></div>
              ) : (
                <div><label className="text-xs font-medium text-foreground mb-1 block">Location</label><input type="text" value={form.location} onChange={e => setForm(p => ({ ...p, location: e.target.value }))} className="w-full px-3 py-2 text-sm border border-border rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary" placeholder="Physical address" /></div>
              )}
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowNew(false)} className="flex-1 px-4 py-2 text-sm border border-border rounded-lg text-foreground hover:bg-muted transition-colors">Cancel</button>
                <button type="submit" disabled={createMeeting.isPending} className="flex-1 px-4 py-2 text-sm bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors disabled:opacity-60" data-testid="button-submit-meeting">Schedule</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

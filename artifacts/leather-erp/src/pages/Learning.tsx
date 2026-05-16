import { useListCourses } from "@workspace/api-client-react";
import { BookOpen, Users, Clock, Award } from "lucide-react";
import leatherImg from "@assets/pexels-cottonbro-6648403_1778953566784.jpg";

const LEVEL_COLORS: Record<string, string> = {
  beginner: "bg-green-100 text-green-700",
  intermediate: "bg-blue-100 text-blue-700",
  advanced: "bg-purple-100 text-purple-700",
};
const CAT_ICONS: Record<string, string> = {
  "Leather Craft": "🧵", "Hide Care": "🐄", "Accounting": "💰",
  "CRM & Sales": "📊", "Compliance & Tax": "⚖️", "Customer Experience": "🤝",
};

export default function Learning() {
  const { data: courses, isLoading } = useListCourses();
  const published = (courses ?? []).filter(c => c.status === "published");
  const totalEnrolled = published.reduce((s, c) => s + (c.enrolledCount ?? 0), 0);
  const totalCompleted = published.reduce((s, c) => s + (c.completedCount ?? 0), 0);
  const categories = [...new Set(published.map(c => c.category).filter(Boolean))];

  return (
    <div className="p-6 space-y-6">
      <div className="relative rounded-2xl overflow-hidden h-36">
        <img src={leatherImg} alt="Learning" className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-r from-sidebar/85 to-sidebar/20 flex items-center px-8">
          <div>
            <h1 className="text-white text-2xl font-bold">Learning Platform</h1>
            <p className="text-white/70 text-sm mt-1">Professional leather industry training & certification</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-card border border-card-border rounded-xl p-4"><BookOpen size={18} className="text-primary mb-2" /><p className="text-foreground text-2xl font-bold">{published.length}</p><p className="text-muted-foreground text-xs">Published Courses</p></div>
        <div className="bg-card border border-card-border rounded-xl p-4"><Users size={18} className="text-blue-500 mb-2" /><p className="text-foreground text-2xl font-bold">{totalEnrolled}</p><p className="text-muted-foreground text-xs">Total Enrollments</p></div>
        <div className="bg-card border border-card-border rounded-xl p-4"><Award size={18} className="text-green-500 mb-2" /><p className="text-foreground text-2xl font-bold">{totalCompleted}</p><p className="text-muted-foreground text-xs">Completions</p></div>
        <div className="bg-card border border-card-border rounded-xl p-4"><Clock size={18} className="text-amber-500 mb-2" /><p className="text-foreground text-2xl font-bold">{categories.length}</p><p className="text-muted-foreground text-xs">Categories</p></div>
      </div>

      <div className="flex flex-wrap gap-2">
        {categories.map(cat => (
          <span key={cat} className="flex items-center gap-1.5 px-3 py-1.5 bg-card border border-card-border rounded-full text-xs font-medium text-foreground">
            <span>{CAT_ICONS[cat ?? ""] ?? "📖"}</span><span>{cat}</span>
          </span>
        ))}
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => <div key={i} className="h-56 bg-muted rounded-xl animate-pulse" />)}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {(courses ?? []).map(course => {
            const completionRate = (course.enrolledCount ?? 0) > 0 ? Math.round(((course.completedCount ?? 0) / (course.enrolledCount ?? 1)) * 100) : 0;
            return (
              <div key={course.id} className={`bg-card border border-card-border rounded-xl overflow-hidden hover:shadow-md transition-shadow ${course.status === "draft" ? "opacity-70" : ""}`} data-testid={`course-card-${course.id}`}>
                <div className="bg-gradient-to-br from-sidebar to-sidebar/70 h-24 flex items-center justify-center">
                  <span className="text-4xl">{CAT_ICONS[course.category ?? ""] ?? "📚"}</span>
                </div>
                <div className="p-4">
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <h3 className="font-semibold text-foreground text-sm leading-tight flex-1">{course.title}</h3>
                    <span className={`text-xs px-1.5 py-0.5 rounded-full font-medium flex-shrink-0 ${LEVEL_COLORS[course.level ?? "beginner"]}`}>{course.level}</span>
                  </div>
                  <p className="text-muted-foreground text-xs line-clamp-2 mb-3">{course.description}</p>
                  <div className="flex items-center gap-3 text-xs text-muted-foreground mb-3">
                    <span className="flex items-center gap-1"><Clock size={11} />{course.duration}min</span>
                    <span className="flex items-center gap-1"><Users size={11} />{course.enrolledCount} enrolled</span>
                  </div>
                  {completionRate > 0 && (
                    <div className="mb-3">
                      <div className="flex items-center justify-between text-xs mb-1">
                        <span className="text-muted-foreground">Completion</span>
                        <span className="font-medium text-foreground">{completionRate}%</span>
                      </div>
                      <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                        <div className="h-full bg-primary rounded-full" style={{ width: `${completionRate}%` }} />
                      </div>
                    </div>
                  )}
                  <div className="flex items-center justify-between">
                    <p className="text-xs text-muted-foreground">{course.instructor}</p>
                    <button className="text-xs bg-primary text-primary-foreground px-3 py-1.5 rounded-lg hover:bg-primary/90 transition-colors" data-testid={`button-enroll-${course.id}`}>
                      {course.status === "draft" ? "Preview" : "Enroll"}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

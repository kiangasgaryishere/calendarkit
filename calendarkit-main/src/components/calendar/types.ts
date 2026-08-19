
export interface CalendarEvent {
  id: string;
  title: string;
  date: Date;
  type: "task" | "meeting";
  priority: "low" | "medium" | "high";
}

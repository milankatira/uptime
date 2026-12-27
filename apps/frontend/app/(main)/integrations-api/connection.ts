export interface Connection {
    id: string;
    type: "Email" | "Slack" | "Discord";
    email: string | null;
}

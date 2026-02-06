type Props = {
  status: "idle" | "correct" | "wrong";
  message?: string;
};

export default function YubiReaction({ status, message }: Props) {
  if (status === "idle") return null;
  return (
    <div className={`reaction ${status} fade-in`}>
      <strong>{status === "correct" ? "〇" : "×"}</strong> {message}
    </div>
  );
}

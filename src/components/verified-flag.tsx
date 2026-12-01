import { Badge } from "@/components/ui/badge";

export function VerifiedFlag({ verified }: { verified: boolean }) {
  return (
    <Badge variant={verified ? "secondary" : "outline"}>
      {verified ? "Confirmed" : "Unconfirmed"}
    </Badge>
  );
}

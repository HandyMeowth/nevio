import { Card } from "@/components/ui/card";

export function StoreNotice({ message }: { message: string }) {
  return (
    <Card className="p-5">
      <h1 className="text-2xl font-semibold text-navy">The account database is not ready</h1>
      <p className="mt-3 text-sm leading-6 text-danger" role="alert">
        {message}
      </p>
    </Card>
  );
}

import type { Metadata } from "next";
import { Suspense } from "react";
import { AppLoading } from "@/components/layout/AppLoading";
import { DemoScreen, demoScreenMetadata, demoStaticParams } from "@/features/demo/screens/DemoScreen";

type Params = Promise<{ slug: string }>;

export function generateStaticParams() {
  return demoStaticParams();
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  return demoScreenMetadata((await params).slug, "en");
}

export default function Page({ params }: { params: Params }) {
  return (
    <Suspense fallback={<AppLoading />}>
      <Content params={params} />
    </Suspense>
  );
}

async function Content({ params }: { params: Params }) {
  return <DemoScreen slug={(await params).slug} locale="en" />;
}

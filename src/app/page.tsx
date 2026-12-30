import { ExcalidrawBoard } from "@/components/ExcalidrawBoard";
import { readStore } from "@/lib/store";

// ISR cached homepage — admin & community API routes call revalidatePath("/") on write
export const revalidate = 3600;

export default function HomePage() {
  const store = readStore();
  // Strip private messages, visitor tracking hashes, unapproved guest notes & poll voter maps
  const { messages: _hidden, ...rest } = store;
  const publicBoard = {
    ...rest,
    guestNotes: (store.guestNotes || [])
      .filter((n) => n.approved !== false)
      .map(({ visitorId: _v, ipHash: _ip, ...clean }) => clean),
    polls: (store.polls || []).map(({ voters: _voters, ...clean }) => clean),
  };
  return <ExcalidrawBoard initialData={publicBoard} />;
}

import { createFileRoute } from '@tanstack/react-router';
import { nativeFull, text } from '@/lib/llms';

export const Route = createFileRoute('/llms-native.txt')({
  server: {
    handlers: {
      GET: async () => text(await nativeFull()),
    },
  },
});

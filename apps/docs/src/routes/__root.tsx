import { createRootRoute, HeadContent, Outlet, Scripts } from '@tanstack/react-router';
import appCss from '@/styles/app.css?url';
import { RootProvider } from 'fumadocs-ui/provider/tanstack';

// Mirrors the Fumadocs theme onto data-cui-theme, and applies the palette before first paint.
const themeBridge = `(()=>{const r=document.documentElement,s=()=>r.setAttribute('data-cui-theme',r.classList.contains('dark')?'dark':'light');new MutationObserver(s).observe(r,{attributes:true,attributeFilter:['class']});s();try{const p=localStorage.getItem('palette');if(p==='obsidian'||p==='iris'||p==='blume')r.setAttribute('data-cui-palette',p)}catch{}})()`;

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      { title: 'CodeUI' },
      { name: 'description', content: 'The design system behind CodeImage. Inkstone design tokens, plain CSS, and a Solid component kit.' },
    ],
    links: [{ rel: 'icon', href: '/codeui.svg', type: 'image/svg+xml' }, { rel: 'stylesheet', href: appCss }],
  }),
  component: RootComponent,
});

function RootComponent() {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <HeadContent />
        <script dangerouslySetInnerHTML={{ __html: themeBridge }} />
      </head>
      <body className="flex flex-col min-h-screen">
        <RootProvider theme={{ defaultTheme: 'dark' }}>
          <Outlet />
        </RootProvider>
        <Scripts />
      </body>
    </html>
  );
}

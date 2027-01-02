import { AudioLines, Bot, LayoutGrid, LoaderCircle, MousePointer2, PanelsTopLeft, Sparkles } from 'lucide-react';
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  useSidebar,
} from '@/components/ui/sidebar';
import { FAMILIES } from './catalog.js';
import { EXAMPLES } from './examples.js';
import { picture } from './parts.jsx';

const ICONS = { cursors: MousePointer2, effects: Sparkles, orbs: AudioLines, spinners: LoaderCircle };
const REPO = 'https://github.com/Luceva2002/opensuite';

/** The mark of GitHub, from its open icon set (Octicons): the icon set of the sidebar has none. */
function GitHubMark() {
  return (
    <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
      <path d="M8 0c4.42 0 8 3.58 8 8a8.013 8.013 0 0 1-5.45 7.59c-.4.08-.55-.17-.55-.38 0-.27.01-1.13.01-2.2 0-.75-.25-1.23-.54-1.48 1.78-.2 3.65-.88 3.65-3.95 0-.88-.31-1.59-.82-2.15.08-.2.36-1.02-.08-2.12 0 0-.67-.22-2.2.82-.64-.18-1.32-.27-2-.27-.68 0-1.36.09-2 .27-1.53-1.03-2.2-.82-2.2-.82-.44 1.1-.16 1.92-.08 2.12-.51.56-.82 1.28-.82 2.15 0 3.06 1.86 3.75 3.64 3.95-.23.2-.44.55-.51 1.07-.46.21-1.61.55-2.33-.66-.15-.24-.6-.83-1.23-.82-.67.01-.27.38.01.53.34.19.73.9.82 1.13.16.45.68 1.31 2.69.94 0 .67.01 1.3.01 1.49 0 .21-.15.45-.55.38A7.995 7.995 0 0 1 0 8c0-4.42 3.58-8 8-8Z" />
    </svg>
  );
}

/**
 * The index of the library, made with the sidebar of shadcn/ui: the name on top, a line for each family, the source at the bottom.
 * It folds to a rail of icons (the button in the bar, its edge, or ⌘B / Ctrl B) and on a phone it is a sheet that slides in.
 * A family is one line that goes straight to its page: the components are found there, and in the search.
 */
export function AppSidebar({ route, pack = 'rose' }) {
  const { setOpenMobile } = useSidebar();
  // a click with the mouse does not leave the link holding the focus: the ring is for who moves with the keyboard
  const go = (event) => {
    if (event.detail > 0) event.currentTarget.blur();
    setOpenMobile(false);
  };
  return (
    <Sidebar variant="floating" collapsible="icon">
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" tooltip="opensuite" asChild>
              <a href="#" aria-label="opensuite, the whole library" onClick={go}>
                <span className="flex aspect-square size-8 items-center justify-center rounded-md bg-sidebar-accent">
                  <img className="size-5" src={picture('arrow', pack)} alt="" />
                </span>
                <span className="mark">
                  open<b>suite</b>
                </span>
              </a>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Library</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton tooltip="Overview" isActive={!route.family} asChild>
                  <a href="#" aria-current={route.family ? undefined : 'page'} onClick={go}>
                    <LayoutGrid />
                    <span>Overview</span>
                  </a>
                </SidebarMenuButton>
              </SidebarMenuItem>
              {FAMILIES.map((family) => {
                const Icon = ICONS[family.id];
                const here = route.family === family.id;
                return (
                  <SidebarMenuItem key={family.id}>
                    <SidebarMenuButton tooltip={family.name} isActive={here} asChild>
                      <a href={`#${family.id}`} aria-current={here ? (route.spec ? 'true' : 'page') : undefined} onClick={go}>
                        <Icon />
                        <span>{family.name}</span>
                      </a>
                    </SidebarMenuButton>
                    <SidebarMenuBadge>{family.count}</SidebarMenuBadge>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
        {/* what the pieces are for: the screens built with them */}
        <SidebarGroup>
          <SidebarGroupLabel>Use it</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton tooltip="Examples" isActive={route.family === 'examples'} asChild>
                  <a href="#examples" aria-current={route.family === 'examples' ? 'page' : undefined} onClick={go}>
                    <PanelsTopLeft />
                    <span>Examples</span>
                  </a>
                </SidebarMenuButton>
                <SidebarMenuBadge>{EXAMPLES.length}</SidebarMenuBadge>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton tooltip="Use with AI" isActive={route.family === 'ai'} asChild>
                  <a href="#ai" aria-current={route.family === 'ai' ? 'page' : undefined} onClick={go}>
                    <Bot />
                    <span>Use with AI</span>
                  </a>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton tooltip="The source on GitHub" asChild>
              <a href={REPO} target="_blank" rel="noreferrer">
                <GitHubMark />
                <span>GitHub</span>
              </a>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}

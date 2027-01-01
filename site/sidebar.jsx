import { ArrowUpRight, AudioLines, LayoutGrid, LoaderCircle, MousePointer2, Sparkles } from 'lucide-react';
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
import { picture } from './parts.jsx';

const ICONS = { cursors: MousePointer2, effects: Sparkles, orbs: AudioLines, spinners: LoaderCircle };
const REPO = 'https://github.com/Luceva2002/opensuite';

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
      </SidebarContent>
      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton tooltip="The source on GitHub" asChild>
              <a href={REPO} target="_blank" rel="noreferrer">
                <ArrowUpRight />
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

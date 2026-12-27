import { useState } from 'react';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import Button from '@mui/material/Button';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import { PROJECTS, type ProjectId } from './projects.ts';
import { projectHref, STUDIES_HREF } from './routes.ts';
import { topLinkSx } from './style.ts';

/** Top bar button that opens the list of the other pages: the studies, then the side projects. */
export default function ProjectsMenu({
  label,
  studies,
  names,
}: {
  label: string;
  studies: string;
  names: Record<ProjectId, string>;
}) {
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  return (
    <>
      <Button
        size="small"
        variant="outlined"
        aria-haspopup="menu"
        aria-expanded={anchor ? 'true' : undefined}
        endIcon={<KeyboardArrowDownIcon />}
        onClick={(e) => setAnchor(e.currentTarget)}
        sx={topLinkSx}
      >
        {label}
      </Button>
      <Menu anchorEl={anchor} open={anchor !== null} onClose={() => setAnchor(null)}>
        <MenuItem component="a" href={STUDIES_HREF} onClick={() => setAnchor(null)}>
          {studies}
        </MenuItem>
        {PROJECTS.map((id) => (
          <MenuItem key={id} component="a" href={projectHref(id)} onClick={() => setAnchor(null)}>
            {names[id]}
          </MenuItem>
        ))}
      </Menu>
    </>
  );
}

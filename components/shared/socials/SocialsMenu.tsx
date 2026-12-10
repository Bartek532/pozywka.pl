"use client";

import { memo } from "react";

import FbIcon from "public/svg/fb.svg";
import IgIcon from "public/svg/ig.svg";
import SpotifyIcon from "public/svg/spotify.svg";
import YtIcon from "public/svg/yt.svg";

import styles from "./SocialsMenu.module.scss";

// Rendered on the client side of the boundary so the icons' SVG markup is not
// serialized into the RSC payload of every page (see components/common/icons).
const renderIcon = (slug: string) => {
  switch (slug) {
    case "fb":
      return <FbIcon />;
    case "ig":
      return <IgIcon />;
    case "spotify":
      return <SpotifyIcon />;
    case "yt":
      return <YtIcon />;
    default:
      return null;
  }
};

type SocialsMenuProps = {
  readonly socials: { slug: string; link: string }[];
};

export const SocialsMenu = memo<SocialsMenuProps>(({ socials }) => (
  <ul className={styles.socials}>
    {socials.map((social) => (
      <li className={styles.social} key={social.slug}>
        <a href={social.link} rel="noopener noreferrer" target="_blank">
          <span className="sr-only">{social.slug}</span>
          {renderIcon(social.slug)}
        </a>
      </li>
    ))}
  </ul>
));

SocialsMenu.displayName = "SocialsMenu";

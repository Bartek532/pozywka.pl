"use client";

/**
 * SVG icons rendered from server components.
 *
 * An SVG imported straight into a server component is serialized into the RSC
 * payload, so its markup ends up twice in every page (HTML + RSC payload) and
 * in every prerendered `.rsc` file. Rendering it behind this client boundary
 * keeps the HTML identical while the payload only carries a reference to this
 * module, which is served as a static, cacheable JS chunk.
 */
import ArrowSvg from "public/svg/arrow.svg";
import AvocadoSvg from "public/svg/avocado.svg";
import CakesSvg from "public/svg/cakes.svg";
import CakesSmallSvg from "public/svg/cakesSmall.svg";
import LogoSmallSvg from "public/svg/logo-small.svg";
import LogoSvg from "public/svg/logo.svg";
import NotFoundSvg from "public/svg/not-found.svg";

import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement>;

export const ArrowIcon = (props: IconProps) => <ArrowSvg {...props} />;
export const AvocadoIcon = (props: IconProps) => <AvocadoSvg {...props} />;
export const CakesIcon = (props: IconProps) => <CakesSvg {...props} />;
export const CakesSmallIcon = (props: IconProps) => <CakesSmallSvg {...props} />;
export const LogoIcon = (props: IconProps) => <LogoSvg {...props} />;
export const LogoSmallIcon = (props: IconProps) => <LogoSmallSvg {...props} />;
export const NotFoundIcon = (props: IconProps) => <NotFoundSvg {...props} />;

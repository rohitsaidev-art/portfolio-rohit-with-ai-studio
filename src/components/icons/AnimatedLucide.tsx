import { motion, useReducedMotion } from 'motion/react';
import type { KubaiIconComponent } from 'kubai-icons-react';
import AppWindowMacIcon from 'kubai-icons-react/line/icons/app-window-mac';
import ArrowUpDownIcon from 'kubai-icons-react/line/icons/arrow-up-down';
import ArrowUpRightIcon from 'kubai-icons-react/line/icons/arrow-up-right';
import CheckIcon from 'kubai-icons-react/line/icons/check';
import CopyIcon from 'kubai-icons-react/line/icons/copy';
import FileTextIcon from 'kubai-icons-react/line/icons/file-text';
import PenToolIcon from 'kubai-icons-react/line/icons/pen-tool';
import LayoutPanelLeftIcon from 'kubai-icons-react/line/icons/layout-panel-left';
import FlaskIcon from 'kubai-icons-react/line/icons/flask';
import { Smartphone as AnimateUiSmartphone } from '../animate-ui/icons/smartphone';
import LayoutGridIcon from 'kubai-icons-react/line/icons/layout-grid';
import MapPinIcon from 'kubai-icons-react/line/icons/map-pin';
import MonitorIcon from 'kubai-icons-react/line/icons/monitor';
import MoonStarIcon from 'kubai-icons-react/line/icons/moon-star';
import SendIcon from 'kubai-icons-react/line/icons/send';
import SettingsIcon from 'kubai-icons-react/line/icons/settings';
import SlidersIcon from 'kubai-icons-react/line/icons/sliders';
import SparklesIcon from 'kubai-icons-react/line/icons/sparkles';
import SunIcon from 'kubai-icons-react/line/icons/sun';
import VolumeIcon from 'kubai-icons-react/line/icons/volume';

interface AnimatedIconProps {
  size?: number;
  className?: string;
  animateOnHover?: boolean;
  animateOnMount?: boolean;
  animate?: boolean;
  active?: boolean;
  strokeWidth?: number;
}

function KubaiLineAdapter({
  Icon,
  size = 16,
  className = '',
  animateOnHover = true,
  animate,
  active,
  strokeWidth = 1.7,
}: AnimatedIconProps & { Icon: KubaiIconComponent }) {
  const prefersReducedMotion = useReducedMotion();
  const controlledHover =
    typeof active === 'boolean'
      ? active
      : typeof animate === 'boolean'
        ? animate
        : undefined;

  return (
    <Icon
      size={size}
      strokeWidth={strokeWidth}
      variant="outline"
      trigger={
        prefersReducedMotion
          ? 'none'
          : controlledHover !== undefined
            ? 'none'
            : animateOnHover
              ? 'auto'
              : 'none'
      }
      hover={prefersReducedMotion ? false : controlledHover}
      className={className}
      aria-hidden="true"
    />
  );
}

export function AnimatedCheckIcon(props: AnimatedIconProps) {
  return <KubaiLineAdapter Icon={CheckIcon} {...props} />;
}

export function AnimatedSunIcon(props: AnimatedIconProps) {
  return <KubaiLineAdapter Icon={SunIcon} {...props} />;
}

export function AnimatedMoonStarIcon(props: AnimatedIconProps) {
  return <KubaiLineAdapter Icon={MoonStarIcon} {...props} />;
}

export function AnimatedMonitorIcon(props: AnimatedIconProps) {
  return <KubaiLineAdapter Icon={MonitorIcon} {...props} />;
}

export function AnimatedSlidersIcon(props: AnimatedIconProps) {
  return <KubaiLineAdapter Icon={SlidersIcon} {...props} />;
}

export function AnimatedSendIcon(props: AnimatedIconProps) {
  return <KubaiLineAdapter Icon={SendIcon} {...props} />;
}

export function AnimatedSettingsIcon(props: AnimatedIconProps) {
  return <KubaiLineAdapter Icon={SettingsIcon} {...props} />;
}

export function AnimatedVolumeIcon(props: AnimatedIconProps) {
  return <KubaiLineAdapter Icon={VolumeIcon} {...props} />;
}

export function AnimatedSortIcon(props: AnimatedIconProps) {
  return <KubaiLineAdapter Icon={ArrowUpDownIcon} {...props} />;
}

export function AnimatedArrowUpRightIcon(props: AnimatedIconProps) {
  return <KubaiLineAdapter Icon={ArrowUpRightIcon} {...props} />;
}

export function AnimatedCopyIcon(props: AnimatedIconProps) {
  return <KubaiLineAdapter Icon={CopyIcon} {...props} />;
}

export function AnimatedAllWorkIcon(props: AnimatedIconProps) {
  return <KubaiLineAdapter Icon={LayoutGridIcon} {...props} />;
}

export function AnimatedWebDesignIcon(props: AnimatedIconProps) {
  return <KubaiLineAdapter Icon={AppWindowMacIcon} {...props} />;
}

export function AnimatedSaasAppIcon(props: AnimatedIconProps) {
  return <KubaiLineAdapter Icon={LayoutPanelLeftIcon} {...props} />;
}

export function AnimatedMobileAppIcon({
  size = 16,
  className = '',
  animateOnHover = true,
  animate,
  active,
  strokeWidth = 1.7,
}: AnimatedIconProps) {
  const prefersReducedMotion = useReducedMotion();
  const isActive = Boolean(!prefersReducedMotion && (active ?? animate));
  return (
    <AnimateUiSmartphone
      size={size}
      strokeWidth={strokeWidth}
      animate={isActive ? 'default' : undefined}
      animateOnHover={animateOnHover && !prefersReducedMotion}
      className={className}
      aria-hidden="true"
    />
  );
}

export function AnimatedBrandIdentityIcon(props: AnimatedIconProps) {
  return <KubaiLineAdapter Icon={PenToolIcon} {...props} />;
}

export function AnimatedFileTextIcon(props: AnimatedIconProps) {
  return <KubaiLineAdapter Icon={FileTextIcon} {...props} />;
}

export function AnimatedMapPinIcon(props: AnimatedIconProps) {
  return <KubaiLineAdapter Icon={MapPinIcon} {...props} />;
}

export function AnimatedExperimentsIcon(props: AnimatedIconProps) {
  return <KubaiLineAdapter Icon={FlaskIcon} {...props} />;
}

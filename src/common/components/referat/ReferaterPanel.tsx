import type { ReactNode } from "react";
import DialogmotePanel, {
  type DialogmotePanelVariant,
} from "@/common/components/panel/DialogmotePanel";
import GamleReferat from "@/common/components/referat/GamleReferat";
import ReferatListe from "@/common/components/referat/ReferatListe";
import SisteReferat from "@/common/components/referat/SisteReferat";
import type { Referat } from "@/types/shared/brev";

const texts = {
  title: "Referat fra dialogmøte",
};

interface Props {
  referater?: Referat[];
  children?: ReactNode;
  variant?: DialogmotePanelVariant;
}

const ReferaterPanel = ({ referater, children, variant }: Props) => {
  if (referater && referater.length > 0) {
    return (
      <DialogmotePanel title={texts.title} variant={variant} headingLevel="2">
        {variant === "section" ? (
          <ReferatListe referater={referater} />
        ) : (
          <>
            <SisteReferat referat={referater[0]} />
            <GamleReferat referater={referater.slice(1)} />
          </>
        )}
        {children}
      </DialogmotePanel>
    );
  }
  return null;
};

export default ReferaterPanel;

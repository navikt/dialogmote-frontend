import {
  BodyShort,
  Box,
  Heading,
  type HeadingProps,
  HStack,
  VStack,
} from "@navikt/ds-react";
import type { ReactNode } from "react";
import CircledIcon from "@/common/components/icon/CircledIcon";

export type DialogmotePanelVariant = "box" | "section";

interface Props {
  title?: string;
  icon?: ReactNode;
  titleSize?: HeadingProps["size"];
  children: ReactNode;
  className?: string;
  variant?: DialogmotePanelVariant;
  headingLevel?: HeadingProps["level"];
  meta?: string;
}

const DialogmotePanel = ({
  title,
  icon,
  titleSize = "medium",
  className,
  children,
  variant = "box",
  headingLevel,
  meta,
}: Props) => {
  if (variant === "section") {
    return (
      <VStack
        as="section"
        gap="space-16"
        marginBlock="space-0 space-40"
        className={className}
      >
        {title && (
          <HStack gap="space-16" align="center" wrap={false}>
            {icon && <CircledIcon icon={icon} />}
            <VStack>
              <Heading
                size={headingLevel === "2" || icon ? "medium" : "small"}
                level={headingLevel ?? "3"}
              >
                {title}
              </Heading>
              {meta && <BodyShort textColor="subtle">{meta}</BodyShort>}
            </VStack>
          </HStack>
        )}
        {children}
      </VStack>
    );
  }

  return (
    <Box
      className={`mb-8 flex flex-col gap-4 ${className ?? ""}`}
      borderWidth="1"
      borderColor="neutral-subtle"
      borderRadius="8"
      background="raised"
      padding="space-16"
    >
      {(title || icon) && (
        <Heading className="flex items-center gap-4" size={titleSize} level="2">
          {icon && <CircledIcon icon={icon} />}
          {title}
        </Heading>
      )}
      {children}
    </Box>
  );
};

export default DialogmotePanel;

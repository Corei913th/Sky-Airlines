import { ReactNode, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import "./AirportDropdown.css";

interface AirportDropdownPortalProps {
  containerRef: React.RefObject<HTMLInputElement | HTMLDivElement | null>;
  children: ReactNode;
  isOpen?: boolean;
}

export function AirportDropdownPortal({
  containerRef,
  children,
  isOpen,
}: AirportDropdownPortalProps) {
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen || !containerRef.current || !dropdownRef.current) return;

    const updatePosition = () => {
      const rect = containerRef.current?.getBoundingClientRect();
      if (rect && dropdownRef.current) {
        dropdownRef.current.style.top = `${rect.bottom + 8}px`;
        dropdownRef.current.style.left = `${rect.left}px`;
        dropdownRef.current.style.width = `${rect.width}px`;
      }
    };

    // Mise à jour initiale
    updatePosition();

    // Listeners pour scroll/resize
    window.addEventListener("scroll", updatePosition, true);
    window.addEventListener("resize", updatePosition);

    return () => {
      window.removeEventListener("scroll", updatePosition, true);
      window.removeEventListener("resize", updatePosition);
    };
  }, [isOpen, containerRef]);

  if (!isOpen) return null;

  const dropdownElement = (
    <div ref={dropdownRef} className="airport-dropdown">
      {children}
    </div>
  );

  // Utiliser createPortal pour sortir du DOM normal et éviter les contextes d'empilement
  return createPortal(dropdownElement, document.body);
}

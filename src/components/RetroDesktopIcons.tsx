import React from 'react';
import { SiteId } from '../types/retro';

interface RetroDesktopIconProps {
  id: SiteId;
  size?: number;
}

/**
 * 24 icônes rétro SVG / pixel-art fidèles aux années 1998-2006
 * (bordures biseautées, couleurs franches, zéro style flat moderne).
 */
export const RetroDesktopIcon: React.FC<RetroDesktopIconProps> = ({ id, size = 44 }) => {
  const commonProps = {
    width: size,
    height: size,
    viewBox: '0 0 36 36',
    'aria-hidden': true as const,
    shapeRendering: 'crispEdges' as const,
  };

  switch (id) {
    case 'google':
      return (
        <svg {...commonProps}>
          <rect x="1" y="1" width="34" height="34" fill="#FFFFFF" stroke="#000080" strokeWidth="2" />
          <rect x="3" y="3" width="30" height="5" fill="#E5ECF9" />
          <text x="6" y="26" fill="#1849C6" fontFamily="Times New Roman, serif" fontWeight="bold" fontSize="22">
            G
          </text>
          <text x="23" y="25" fill="#D93025" fontFamily="Times New Roman, serif" fontWeight="bold" fontSize="14">
            !
          </text>
          <rect x="4" y="29" width="7" height="3" fill="#1849C6" />
          <rect x="11" y="29" width="7" height="3" fill="#D93025" />
          <rect x="18" y="29" width="7" height="3" fill="#EAB308" />
          <rect x="25" y="29" width="7" height="3" fill="#15803D" />
        </svg>
      );

    case 'lycos':
      return (
        <svg {...commonProps}>
          <rect x="1" y="1" width="34" height="34" fill="#FFCC00" stroke="#003399" strokeWidth="2" />
          {/* Labrador noir pixelisé */}
          <rect x="7" y="13" width="14" height="10" fill="#111111" />
          <rect x="19" y="8" width="9" height="8" fill="#111111" />
          <rect x="26" y="10" width="5" height="4" fill="#111111" />
          <rect x="22" y="10" width="2" height="2" fill="#FFFFFF" />
          <rect x="9" y="23" width="4" height="7" fill="#111111" />
          <rect x="17" y="23" width="4" height="7" fill="#111111" />
          <rect x="4" y="11" width="4" height="3" fill="#111111" />
          <rect x="18" y="15" width="7" height="2" fill="#CC0000" />
        </svg>
      );

    case 'caramail':
      return (
        <svg {...commonProps}>
          <rect x="1" y="1" width="34" height="34" fill="#FF6600" stroke="#662200" strokeWidth="2" />
          <rect x="5" y="9" width="26" height="18" fill="#FFCC33" stroke="#000000" strokeWidth="2" />
          <polyline points="5,9 18,20 31,9" fill="none" stroke="#000000" strokeWidth="2" />
          <rect x="14" y="22" width="8" height="3" fill="#CC0000" />
        </svg>
      );

    case 'youtube':
      return (
        <svg {...commonProps}>
          <rect x="1" y="1" width="34" height="34" fill="#EEEEEE" stroke="#333333" strokeWidth="2" />
          <rect x="4" y="7" width="28" height="22" rx="4" fill="#CC181E" stroke="#660000" strokeWidth="2" />
          <polygon points="14,12 14,24 25,18" fill="#FFFFFF" />
          <rect x="7" y="9" width="8" height="2" fill="#FF9999" />
        </svg>
      );

    case 'msn':
      return (
        <svg {...commonProps}>
          <rect x="1" y="1" width="34" height="34" fill="#D8ECFF" stroke="#004E98" strokeWidth="2" />
          {/* Bonhomme vert (gauche/arrière) */}
          <circle cx="13" cy="11" r="4.5" fill="#44B732" stroke="#185C10" strokeWidth="1.5" />
          <path d="M5,28 C5,20 10,17 14,17 C18,17 21,20 21,28 Z" fill="#44B732" stroke="#185C10" strokeWidth="1.5" />
          {/* Bonhomme bleu (droite/avant) */}
          <circle cx="23" cy="14" r="4.8" fill="#2B84D6" stroke="#003366" strokeWidth="1.5" />
          <path d="M14,31 C14,23 19,20 23,20 C27,20 32,23 32,31 Z" fill="#2B84D6" stroke="#003366" strokeWidth="1.5" />
        </svg>
      );

    case 'hotmail':
      return (
        <svg {...commonProps}>
          <rect x="1" y="1" width="34" height="34" fill="#FFFFCC" stroke="#003366" strokeWidth="2" />
          <rect x="2" y="2" width="32" height="7" fill="#003366" />
          <rect x="5" y="11" width="26" height="19" fill="#3366CC" stroke="#001F4D" strokeWidth="2" />
          <polyline points="5,11 18,22 31,11" fill="none" stroke="#FFFF66" strokeWidth="2" />
          <rect x="6" y="4" width="12" height="3" fill="#FFCC00" />
        </svg>
      );

    case 'skyblog':
      return (
        <svg {...commonProps}>
          <rect x="1" y="1" width="34" height="34" fill="#000000" stroke="#FF0099" strokeWidth="2" />
          <rect x="4" y="4" width="28" height="28" fill="#111111" stroke="#333333" strokeWidth="1" />
          <text x="9" y="27" fill="#FFFF00" fontFamily="Verdana, Arial, sans-serif" fontWeight="900" fontSize="25">
            S
          </text>
          <rect x="5" y="29" width="26" height="3" fill="#00FF00" />
        </svg>
      );

    case 'altavista':
      return (
        <svg {...commonProps}>
          <rect x="1" y="1" width="34" height="34" fill="#FFFFFF" stroke="#003366" strokeWidth="2" />
          <rect x="2" y="2" width="32" height="17" fill="#6FA4D8" />
          {/* Montagnes & vague bleue AltaVista */}
          <polygon points="2,22 12,10 21,22" fill="#004488" />
          <polygon points="14,22 24,8 34,22" fill="#002255" />
          <polygon points="10,12 12,10 14,12" fill="#FFFFFF" />
          <polygon points="22,10 24,8 26,10" fill="#FFFFFF" />
          <rect x="2" y="22" width="32" height="12" fill="#0066AA" />
          <text x="5" y="32" fill="#FFFF00" fontFamily="Arial, sans-serif" fontWeight="bold" fontSize="9">
            AV98
          </text>
        </svg>
      );

    case 'voila':
      return (
        <svg {...commonProps}>
          <rect x="1" y="1" width="34" height="34" fill="#003399" stroke="#001A66" strokeWidth="2" />
          <rect x="3" y="3" width="30" height="30" fill="#FF6600" />
          <polygon points="6,7 13,7 18,24 23,7 30,7 21,30 15,30" fill="#003399" stroke="#FFFFFF" strokeWidth="1.5" />
        </svg>
      );

    case 'wanadoo':
      return (
        <svg {...commonProps}>
          <rect x="1" y="1" width="34" height="34" fill="#FFCC00" stroke="#003399" strokeWidth="2" />
          <rect x="2" y="2" width="32" height="9" fill="#003399" />
          <rect x="4" y="14" width="28" height="16" fill="#003399" />
          <text x="6" y="26" fill="#FFCC00" fontFamily="Arial, sans-serif" fontWeight="900" fontSize="14">
            W!
          </text>
          <rect x="22" y="16" width="8" height="4" fill="#FF6600" />
          <rect x="22" y="22" width="8" height="4" fill="#FFFFFF" />
        </svg>
      );

    case 'yahoo':
      return (
        <svg {...commonProps}>
          <rect x="1" y="1" width="34" height="34" fill="#FFFFCC" stroke="#CC0000" strokeWidth="2" />
          <rect x="3" y="3" width="30" height="24" fill="#FFFFFF" />
          <text x="5" y="25" fill="#CC0000" fontFamily="Times New Roman, serif" fontWeight="bold" fontSize="23">
            Y!
          </text>
          <rect x="3" y="29" width="30" height="4" fill="#FFCC00" />
        </svg>
      );

    case 'aol':
      return (
        <svg {...commonProps}>
          <rect x="1" y="1" width="34" height="34" fill="#E6F0FF" stroke="#003399" strokeWidth="2" />
          <polygon points="18,4 32,31 4,31" fill="#003399" stroke="#001A66" strokeWidth="1.5" />
          <circle cx="18" cy="18" r="4" fill="#FFFFFF" />
          <circle cx="18" cy="18" r="2" fill="#003399" />
          <rect x="12" y="25" width="12" height="3" fill="#FFCC00" />
        </svg>
      );

    case 'icq':
      return (
        <svg {...commonProps}>
          <rect x="1" y="1" width="34" height="34" fill="#E8F5E9" stroke="#1B5E20" strokeWidth="2" />
          {/* Fleur ICQ : pétales verts et centre rouge */}
          <circle cx="18" cy="9" r="4.5" fill="#2E9E2E" />
          <circle cx="26" cy="14" r="4.5" fill="#2E9E2E" />
          <circle cx="25" cy="23" r="4.5" fill="#2E9E2E" />
          <circle cx="18" cy="27" r="4.5" fill="#2E9E2E" />
          <circle cx="11" cy="23" r="4.5" fill="#2E9E2E" />
          <circle cx="10" cy="14" r="4.5" fill="#2E9E2E" />
          <circle cx="18" cy="18" r="5.2" fill="#DC2626" stroke="#7F1D1D" strokeWidth="1.2" />
        </svg>
      );

    case 'myspace':
      return (
        <svg {...commonProps}>
          <rect x="1" y="1" width="34" height="34" fill="#003399" stroke="#001A4D" strokeWidth="2" />
          <circle cx="11" cy="14" r="3" fill="#99CCFF" />
          <rect x="8" y="18" width="6" height="9" fill="#99CCFF" />
          <circle cx="19" cy="12" r="3.5" fill="#FFFFFF" />
          <rect x="15" y="17" width="8" height="11" fill="#FFFFFF" />
          <circle cx="27" cy="10" r="4" fill="#66B2FF" />
          <rect x="23" y="15" width="8" height="14" fill="#66B2FF" />
        </svg>
      );

    case 'copainsdavant':
      return (
        <svg {...commonProps}>
          <rect x="1" y="1" width="34" height="34" fill="#FFFFFF" stroke="#336699" strokeWidth="2" />
          <rect x="2" y="2" width="32" height="10" fill="#336699" />
          <circle cx="11" cy="19" r="3.5" fill="#336699" />
          <rect x="7" y="23" width="8" height="9" fill="#336699" />
          <circle cx="24" cy="18" r="3.8" fill="#FF8833" />
          <rect x="19" y="23" width="10" height="9" fill="#FF8833" />
          <rect x="6" y="5" width="24" height="4" fill="#FFFFFF" />
        </svg>
      );

    case 'emule':
      return (
        <svg {...commonProps}>
          <rect x="1" y="1" width="34" height="34" fill="#FFF3E0" stroke="#5D4037" strokeWidth="2" />
          {/* Tête d'âne pixelisée */}
          <rect x="9" y="5" width="4" height="10" fill="#795548" />
          <rect x="23" y="5" width="4" height="10" fill="#795548" />
          <rect x="10" y="13" width="16" height="14" fill="#8D6E63" stroke="#3E2723" strokeWidth="1.5" />
          <rect x="13" y="17" width="3" height="3" fill="#111111" />
          <rect x="20" y="17" width="3" height="3" fill="#111111" />
          <rect x="12" y="23" width="12" height="6" fill="#D7CCC8" />
        </svg>
      );

    case 'napster':
      return (
        <svg {...commonProps}>
          <rect x="1" y="1" width="34" height="34" fill="#E0ECFF" stroke="#003366" strokeWidth="2" />
          {/* Chat bleu portant un casque audio */}
          <path d="M7,19 C7,8 29,8 29,19" fill="none" stroke="#111111" strokeWidth="3" />
          <rect x="4" y="15" width="4" height="9" fill="#333333" />
          <rect x="28" y="15" width="4" height="9" fill="#333333" />
          <polygon points="10,15 12,10 15,15" fill="#1D63B8" />
          <polygon points="21,15 24,10 26,15" fill="#1D63B8" />
          <rect x="10" y="14" width="16" height="14" fill="#2B7AD4" stroke="#002255" strokeWidth="1.5" />
          <rect x="13" y="18" width="3" height="3" fill="#FFFFFF" />
          <rect x="20" y="18" width="3" height="3" fill="#FFFFFF" />
          <rect x="14" y="19" width="1.5" height="1.5" fill="#000000" />
          <rect x="21" y="19" width="1.5" height="1.5" fill="#000000" />
          <rect x="16" y="23" width="4" height="2" fill="#FFCC00" />
        </svg>
      );

    case 'winamp':
      return (
        <svg {...commonProps}>
          <rect x="1" y="1" width="34" height="34" fill="#22252A" stroke="#FF9900" strokeWidth="2" />
          <polygon points="21,4 10,19 18,19 14,32 27,15 19,15" fill="#FFCC00" stroke="#CC6600" strokeWidth="1.5" />
        </svg>
      );

    case 'jeuxvideo':
      return (
        <svg {...commonProps}>
          <rect x="1" y="1" width="34" height="34" fill="#003366" stroke="#FF6600" strokeWidth="2" />
          <rect x="2" y="2" width="32" height="9" fill="#FF6600" />
          <text x="5" y="27" fill="#FFFFFF" fontFamily="Impact, Arial Black, sans-serif" fontWeight="900" fontSize="18">
            JV
          </text>
          <circle cx="27" cy="23" r="3" fill="#FFCC00" />
          <rect x="7" y="4" width="22" height="4" fill="#003366" />
        </svg>
      );

    case 'ebay':
      return (
        <svg {...commonProps}>
          <rect x="1" y="1" width="34" height="34" fill="#FFFFFF" stroke="#404040" strokeWidth="2" />
          <text x="4" y="23" fontFamily="Arial, sans-serif" fontWeight="bold" fontSize="13">
            <tspan fill="#E53238">e</tspan>
            <tspan fill="#0064D2">B</tspan>
            <tspan fill="#F5AF02">a</tspan>
            <tspan fill="#86B817">y</tspan>
          </text>
          <rect x="4" y="26" width="28" height="4" fill="#F5AF02" />
        </svg>
      );

    case 'wikipedia':
      return (
        <svg {...commonProps}>
          <rect x="1" y="1" width="34" height="34" fill="#F8F9FA" stroke="#555555" strokeWidth="2" />
          <circle cx="18" cy="18" r="12" fill="#E0E0E0" stroke="#333333" strokeWidth="1.5" />
          <text x="10" y="24" fill="#111111" fontFamily="Times New Roman, serif" fontWeight="bold" fontSize="17">
            W
          </text>
        </svg>
      );

    case 'prizee':
      return (
        <svg {...commonProps}>
          <rect x="1" y="1" width="34" height="34" fill="#0077CC" stroke="#FFCC00" strokeWidth="2" />
          {/* Mascotte poisson pixelisé jaune Bubulle */}
          <polygon points="24,18 32,11 32,25" fill="#FFAA00" stroke="#994400" strokeWidth="1" />
          <ellipse cx="16" cy="18" rx="10" ry="8" fill="#FFDD00" stroke="#994400" strokeWidth="1.5" />
          <circle cx="12" cy="16" r="2.2" fill="#FFFFFF" />
          <circle cx="11.5" cy="16" r="1.2" fill="#000000" />
          <circle cx="6" cy="8" r="2" fill="#99EEFF" />
          <circle cx="10" cy="6" r="1.4" fill="#99EEFF" />
        </svg>
      );

    case 'lequipe':
      return (
        <svg {...commonProps}>
          <rect x="1" y="1" width="34" height="34" fill="#E30613" stroke="#111111" strokeWidth="2" />
          <rect x="3" y="9" width="30" height="18" fill="#E30613" />
          <text
            x="18"
            y="23"
            textAnchor="middle"
            fill="#FFFFFF"
            fontFamily="Impact, Arial Black, sans-serif"
            fontStyle="italic"
            fontWeight="900"
            fontSize="12.5"
          >
            L’ÉQ
          </text>
          <rect x="4" y="28" width="28" height="3" fill="#FFFFFF" />
        </svg>
      );

    case 'minitel':
      return (
        <svg {...commonProps}>
          <rect x="1" y="1" width="34" height="34" fill="#C4B69E" stroke="#4E4234" strokeWidth="2" />
          <rect x="5" y="5" width="26" height="17" fill="#1A1A1A" stroke="#555555" strokeWidth="1.5" />
          <text x="7" y="16" fill="#E0E0E0" fontFamily="Courier New, monospace" fontWeight="bold" fontSize="8">
            3615
          </text>
          <rect x="5" y="24" width="26" height="7" fill="#8C7B65" />
          <rect x="7" y="26" width="5" height="3" fill="#FFFFFF" />
          <rect x="14" y="26" width="5" height="3" fill="#FFFFFF" />
          <rect x="21" y="26" width="8" height="3" fill="#33CC66" />
        </svg>
      );
  }
};

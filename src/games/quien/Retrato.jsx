import React from "react";

const PIEL = { 1: "#FFDCC2", 2: "#F2BE94", 3: "#C98B5A", 4: "#8A5536" },
  PELO = {
    negro: "#2A2320",
    castaño: "#8A4F24",
    rubio: "#F2C33C",
    pelirrojo: "#DE5B25",
    blanco: "#EEEBE3",
  },
  OJOS = { marrones: "#6A3B16", azules: "#2E7DD1", verdes: "#2E9A56" },
  ROPA = ["#EE4B2B", "#2E7DD1", "#0F5B45", "#FF9EC4", "#8E5BC0", "#F58A1F"];
export default function Retrato({ p, i }) {
  const piel = PIEL[p.piel],
    pelo = PELO[p.pelo],
    tiene = (r) => p.rasgos.includes(r),
    cejas = p.pelo === "blanco" ? "#B9B4AB" : pelo;
  return (
    <svg viewBox="0 0 100 112" className="qu-retrato" aria-hidden="true">
      <rect
        width="100"
        height="112"
        fill={["#FFE7A3", "#BFE6F5", "#FFD3E3", "#CDEBC8"][i % 4]}
      />
      <g
        stroke="#17130F"
        strokeWidth="2.6"
        strokeLinejoin="round"
        strokeLinecap="round"
      >
        {p.peinado === "largo" && (
          <path
            d="M20 50Q14 8 50 10T80 50Q80 78 90 94H10Q20 76 20 50Z"
            fill={pelo}
          />
        )}
        {p.peinado === "rizado" && (
          <path
            d="M18 66Q4 62 12 50Q2 40 14 32Q12 17 28 18Q34 4 48 11Q62 2 71 16Q88 14 87 31Q99 40 88 50Q97 62 82 66Z"
            fill={pelo}
          />
        )}
        {p.peinado === "mono" && <circle cx="50" cy="13" r="12" fill={pelo} />}
        <path d="M12 116Q12 90 38 88H62Q88 90 88 116Z" fill={ROPA[i % 6]} />
        <path d="M40 74V90Q50 99 60 90V74Z" fill={piel} />
        <circle cx="24" cy="55" r="6.500" fill={piel} />
        <circle cx="76" cy="55" r="6.500" fill={piel} />
        <path
          d="M25 46Q25 22 50 22T75 46V58Q74 82 50 83Q26 82 25 58Z"
          fill={piel}
        />
        {tiene("barba") && (
          <path
            d="M25 53Q30 64 38 62Q50 57 62 62Q70 64 75 53V62Q73 88 50 90Q27 88 25 62ZM41 69Q50 76 59 69Q50 66 41 69Z"
            fillRule="evenodd"
            fill={pelo}
          />
        )}
        {p.peinado === "corto" && (
          <path
            d="M24 48Q18 16 50 15T76 48Q71 40 69 33Q50 38 36 29Q31 38 24 48Z"
            fill={pelo}
          />
        )}
        {["largo", "mono"].includes(p.peinado) && (
          <path
            d="M24 50Q22 18 50 18T76 50Q72 34 52 30Q34 32 24 50Z"
            fill={pelo}
          />
        )}
        {p.peinado === "rizado" && (
          <path
            d="M25 44Q24 30 34 33Q38 23 48 30Q58 22 63 32Q74 29 75 44Q80 18 50 17T25 44Z"
            fill={pelo}
          />
        )}
        {p.peinado === "calvo" && (
          <>
            <path
              d="M25 54Q17 47 24 37Q29 45 25 54ZM75 54Q83 47 76 37Q71 45 75 54Z"
              fill={pelo}
            />
            <path
              d="M39 29Q46 25 52 27"
              fill="none"
              stroke="#fff"
              strokeWidth="3.500"
            />
          </>
        )}
        <path
          d="M33 43Q38 39 44 42M56 42Q62 39 67 43"
          fill="none"
          stroke={cejas}
          strokeWidth="3.600"
        />
      </g>
      {[39, 61].map((x) => (
        <g key={x}>
          <ellipse cx={x} cy="52" rx="6" ry="5.200" fill="#fff" />
          <circle cx={x} cy="52" r="3.900" fill={OJOS[p.ojos]} />
          <circle cx={x} cy="52" r="1.700" fill="#17130F" />
        </g>
      ))}
      {tiene("pecas") && (
        <g fill="#B5562B">
          {[
            [31, 60],
            [35, 63],
            [30, 65],
            [65, 63],
            [69, 60],
            [70, 65],
            [38, 60],
            [62, 60],
          ].map(([x, y]) => (
            <circle key={x + "" + y} cx={x} cy={y} r="1.500" />
          ))}
        </g>
      )}
      <g
        stroke="#17130F"
        strokeWidth="2.600"
        strokeLinejoin="round"
        strokeLinecap="round"
      >
        {tiene("nariz") ? (
          <path d="M46 51Q38 66 45 68Q50 72 55 68Q62 66 54 51" fill={piel} />
        ) : (
          <path d="M49 56Q46 63 51 63" fill="none" />
        )}
        {!tiene("barba") && <path d="M42 73Q50 79 58 73" fill="none" />}
        {tiene("bigote") && (
          <path
            d="M50 66Q42 62 34 70Q42 75 50 69Q58 75 66 70Q58 62 50 66Z"
            fill={cejas}
          />
        )}
        {tiene("gafas") && (
          <g fill="#ffffff55">
            <circle cx="38" cy="52" r="10" />
            <circle cx="62" cy="52" r="10" />
            <path d="M48 51h4M28 50l-4-2M72 50l4-2" />
          </g>
        )}
        {tiene("pendientes") && (
          <g fill="#FFC629">
            <circle cx="24" cy="66" r="4.200" />
            <circle cx="76" cy="66" r="4.200" />
          </g>
        )}
        {tiene("sombrero") && (
          <>
            <path d="M28 27Q28 3 50 5T72 27Z" fill={ROPA[(i + 2) % 6]} />
            <path
              d="M12 30Q50 18 88 30Q50 40 12 30Z"
              fill={ROPA[(i + 2) % 6]}
            />
          </>
        )}
        {tiene("corbata") && (
          <path
            d="M45 92H55L53 99L58 113H42L47 99Z"
            fill="#17130F"
            stroke="#fff"
            strokeWidth="2"
          />
        )}
        {tiene("collar") && (
          <g fill="#fff" strokeWidth="1.800">
            {[
              [34, 91],
              [40, 96],
              [47, 99],
              [54, 99],
              [61, 96],
              [67, 91],
            ].map(([x, y]) => (
              <circle key={x} cx={x} cy={y} r="4" />
            ))}
          </g>
        )}
      </g>
    </svg>
  );
}

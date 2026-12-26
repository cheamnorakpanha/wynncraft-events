const credits = [
  {
    label: "Created by",
    name: "Cheam Norakpanha",
    href: "https://github.com/cheamnorakpanha",
  },
  { label: "Based on", name: "Wynncraft", href: "https://wynncraft.com" },
  { label: "Built on", name: "Minecraft", href: "https://www.minecraft.net" },
  { label: "Powered by", name: "Netlify", href: "https://www.netlify.com" },
];

export function SiteFooter() {
  return (
    <footer className="mt-auto">
      <Treeline />
      <div className="bg-panel">
        <div className="mx-auto flex max-w-7xl flex-col gap-x-16 gap-y-6 px-4 pt-6 pb-8 lg:flex-row lg:items-center lg:justify-between">
          <p className="font-heading text-3xl leading-tight font-semibold">
            Wynncraft Events
          </p>
          <dl className="grid grid-cols-2 gap-x-8 gap-y-4 sm:grid-cols-4 lg:gap-x-12">
            {credits.map(({ label, name, href }) => (
              <div key={name}>
                <dt className="text-base text-muted">{label}</dt>
                <dd>
                  <a
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-block py-1 font-bold underline decoration-accent decoration-2 underline-offset-4 hover:text-accent"
                  >
                    {name}
                  </a>
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </footer>
  );
}

/** A blocky forest edge that echoes the landscape at the top of the page. */
function Treeline() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 1600 72"
      preserveAspectRatio="xMidYMax slice"
      shapeRendering="crispEdges"
      className="-mb-px block h-18 w-full"
    >
      <path fill="var(--panel)" d="M0 72V56H16V52H32V48H48V48H64V48H80V48H96V48H112V52H128V52H144V52H160V52H176V52H192V48H208V48H224V48H240V48H256V48H272V52H288V52H304V56H320V60H336V60H352V60H368V60H384V60H400V60H416V56H432V56H448V56H464V56H480V56H496V60H512V60H528V60H544V60H560V56H576V56H592V52H608V48H624V48H640V44H656V44H672V48H688V48H704V52H720V52H736V52H752V52H768V52H784V48H800V48H816V48H832V48H848V52H864V52H880V56H896V60H912V60H928V64H944V64H960V60H976V60H992V56H1008V56H1024V56H1040V56H1056V56H1072V56H1088V60H1104V60H1120V60H1136V56H1152V56H1168V52H1184V48H1200V48H1216V44H1232V44H1248V48H1264V48H1280V48H1296V52H1312V52H1328V52H1344V52H1360V52H1376V48H1392V48H1408V48H1424V52H1440V52H1456V56H1472V60H1488V60H1504V64H1520V64H1536V64H1552V60H1568V60H1584V56H1600V72Z" />
      <path fill="var(--panel)" d="M4 32h4v4h-4zM0 36h12v4h-12zM4 40h4v4h-4zM0 44h12v4h-12zM4 48h4v4h-4zM-4 52h20v4h-20zM-4 56h20v4h-20zM62 32h4v4h-4zM58 36h12v4h-12zM62 40h4v4h-4zM58 44h12v4h-12zM58 48h12v4h-12zM146 28h4v4h-4zM142 32h12v4h-12zM146 36h4v4h-4zM142 40h12v4h-12zM146 44h4v4h-4zM138 48h20v4h-20zM138 52h20v4h-20zM172 28h4v4h-4zM168 32h12v4h-12zM172 36h4v4h-4zM168 40h12v4h-12zM172 44h4v4h-4zM164 48h20v4h-20zM164 52h20v4h-20zM198 24h4v4h-4zM194 28h12v4h-12zM198 32h4v4h-4zM194 36h12v4h-12zM198 40h4v4h-4zM190 44h20v4h-20zM190 48h20v4h-20zM282 28h4v4h-4zM278 32h12v4h-12zM282 36h4v4h-4zM278 40h12v4h-12zM282 44h4v4h-4zM274 48h20v4h-20zM274 52h20v4h-20zM366 44h4v4h-4zM362 48h12v4h-12zM366 52h4v4h-4zM362 56h12v4h-12zM362 60h12v4h-12zM486 32h4v4h-4zM482 36h12v4h-12zM486 40h4v4h-4zM482 44h12v4h-12zM486 48h4v4h-4zM478 52h20v4h-20zM478 56h20v4h-20zM512 36h4v4h-4zM508 40h12v4h-12zM512 44h4v4h-4zM508 48h12v4h-12zM512 52h4v4h-4zM504 56h20v4h-20zM504 60h20v4h-20zM596 28h4v4h-4zM592 32h12v4h-12zM596 36h4v4h-4zM592 40h12v4h-12zM596 44h4v4h-4zM588 48h20v4h-20zM588 52h20v4h-20zM636 16h4v4h-4zM632 20h12v4h-12zM636 24h4v4h-4zM632 28h12v4h-12zM636 32h4v4h-4zM628 36h20v4h-20zM632 40h12v4h-12zM628 44h20v4h-20zM628 48h20v4h-20zM676 32h4v4h-4zM672 36h12v4h-12zM676 40h4v4h-4zM672 44h12v4h-12zM672 48h12v4h-12zM716 20h4v4h-4zM712 24h12v4h-12zM716 28h4v4h-4zM712 32h12v4h-12zM716 36h4v4h-4zM708 40h20v4h-20zM712 44h12v4h-12zM708 48h20v4h-20zM708 52h20v4h-20zM756 28h4v4h-4zM752 32h12v4h-12zM756 36h4v4h-4zM752 40h12v4h-12zM756 44h4v4h-4zM748 48h20v4h-20zM748 52h20v4h-20zM782 32h4v4h-4zM778 36h12v4h-12zM782 40h4v4h-4zM778 44h12v4h-12zM778 48h12v4h-12zM822 24h4v4h-4zM818 28h12v4h-12zM822 32h4v4h-4zM818 36h12v4h-12zM822 40h4v4h-4zM814 44h20v4h-20zM814 48h20v4h-20zM862 28h4v4h-4zM858 32h12v4h-12zM862 36h4v4h-4zM858 40h12v4h-12zM862 44h4v4h-4zM854 48h20v4h-20zM854 52h20v4h-20zM920 36h4v4h-4zM916 40h12v4h-12zM920 44h4v4h-4zM916 48h12v4h-12zM920 52h4v4h-4zM912 56h20v4h-20zM912 60h20v4h-20zM960 36h4v4h-4zM956 40h12v4h-12zM960 44h4v4h-4zM956 48h12v4h-12zM960 52h4v4h-4zM952 56h20v4h-20zM952 60h20v4h-20zM1000 32h4v4h-4zM996 36h12v4h-12zM1000 40h4v4h-4zM996 44h12v4h-12zM1000 48h4v4h-4zM992 52h20v4h-20zM992 56h20v4h-20zM1084 32h4v4h-4zM1080 36h12v4h-12zM1084 40h4v4h-4zM1080 44h12v4h-12zM1084 48h4v4h-4zM1076 52h20v4h-20zM1076 56h20v4h-20zM1110 36h4v4h-4zM1106 40h12v4h-12zM1110 44h4v4h-4zM1106 48h12v4h-12zM1110 52h4v4h-4zM1102 56h20v4h-20zM1102 60h20v4h-20zM1194 24h4v4h-4zM1190 28h12v4h-12zM1194 32h4v4h-4zM1190 36h12v4h-12zM1194 40h4v4h-4zM1186 44h20v4h-20zM1186 48h20v4h-20zM1234 20h4v4h-4zM1230 24h12v4h-12zM1234 28h4v4h-4zM1230 32h12v4h-12zM1234 36h4v4h-4zM1226 40h20v4h-20zM1226 44h20v4h-20zM1260 24h4v4h-4zM1256 28h12v4h-12zM1260 32h4v4h-4zM1256 36h12v4h-12zM1260 40h4v4h-4zM1252 44h20v4h-20zM1252 48h20v4h-20zM1318 36h4v4h-4zM1314 40h12v4h-12zM1318 44h4v4h-4zM1314 48h12v4h-12zM1314 52h12v4h-12zM1438 28h4v4h-4zM1434 32h12v4h-12zM1438 36h4v4h-4zM1434 40h12v4h-12zM1438 44h4v4h-4zM1430 48h20v4h-20zM1430 52h20v4h-20zM1464 32h4v4h-4zM1460 36h12v4h-12zM1464 40h4v4h-4zM1460 44h12v4h-12zM1464 48h4v4h-4zM1456 52h20v4h-20zM1456 56h20v4h-20zM1522 40h4v4h-4zM1518 44h12v4h-12zM1522 48h4v4h-4zM1518 52h12v4h-12zM1522 56h4v4h-4zM1514 60h20v4h-20zM1514 64h20v4h-20z" />
    </svg>
  );
}

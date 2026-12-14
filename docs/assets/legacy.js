const oldRoutes = {"featured":"featured/","works":"works/","about":"about/","contact":"contact/","bamms-snack-shack":"stories/bamms-snack-shack/","chinatown-grocers":"stories/chinatown-grocers/","toronto-waterfront-marathon":"stories/toronto-waterfront-marathon/","ottawa-warming-centres":"stories/ottawa-warming-centres/","ottawa-fitness-memberships":"stories/ottawa-fitness-memberships/","mochi-lab":"stories/mochi-lab/","aurora-reef":"stories/aurora-reef/","matcha-and-pilates":"stories/matcha-and-pilates/"};
function openOldRoute() {
  const hash = location.hash.slice(1);
  if (Object.hasOwn(oldRoutes, hash)) location.replace(oldRoutes[hash]);
}
openOldRoute();
window.addEventListener('hashchange', openOldRoute);

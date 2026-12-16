import { Outlet, useOutletContext } from 'react-router-dom';
/** Hands the frame's own setting on to the pages inside a group of routes. */
export const LearnerOutlet = () => <Outlet context={useOutletContext()} />;

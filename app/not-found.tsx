import Link from "next/link";

import { NotFoundIcon } from "components/common/icons/Icons";
import { DEFAULT_METADATA } from "lib/metadata";

export const metadata = DEFAULT_METADATA;

const NotFoundPage = () => (
  <div className="error">
    <Link href="/" className="link">
      <NotFoundIcon className="icon" />
      <span className="sr-only">powrót do strony głównej</span>
    </Link>
  </div>
);

export default NotFoundPage;

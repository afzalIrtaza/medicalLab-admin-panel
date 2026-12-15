"use client";

import DataImporter from "@/app/components/DataImporter";
import { useAdmin } from "../_lib/admin-context";

export default function ImportPage() {
  const {
    fetchPosts,
    fetchTests,
    goTo,
    importTargetType,
    notify,
    posts,
    tests,
    token,
  } = useAdmin();

  return (
          <div className="animate-in fade-in duration-200">
            <DataImporter
              token={token}
              initialType={importTargetType}
              existingTests={tests}
              existingPosts={posts}
              onRefreshData={() => {
                fetchTests();
                fetchPosts();
              }}
              onClose={() => goTo(importTargetType === "tests" ? "tests" : "posts")}
              notify={notify}
            />
          </div>
  );
}

"use client";

import React from "react";
import PackagesGate from "@/components/PackagesGate";
import ConsultationBlock from "@/components/ConsultationBlock";

export default function PlansPage() {
  return (
    <div className="mx-auto max-w-7xl space-y-10 px-4 py-8 sm:px-6 lg:px-8">
      <PackagesGate />
      <ConsultationBlock />
    </div>
  );
}

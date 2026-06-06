import React from "react";

const PageWrapper = ({ children }: { children: React.ReactNode }) => {
  return (
    <div className="p-5">
      <h1 className="text-xl font-bold uppercase text-center">React Hook Form</h1>
      <div className="mt-6 container max-w-240 mx-auto bg-white shadow-sm p-5">{children}</div>
    </div>
  );
};

export default PageWrapper;

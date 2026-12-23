export type PageProps<T> = {
  params?: Promise<T>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
};

export type Breadcrumb = {
  title: string;
  link?: string;
  isActive?: boolean;
};

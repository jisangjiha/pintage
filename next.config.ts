import path from "node:path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // 상위 폴더(~/Documents)에 다른 package-lock.json 이 있어 Next 가 워크스페이스
  // 루트를 잘못 추론하는 경고를 막기 위해 이 프로젝트 폴더를 루트로 고정한다.
  turbopack: {
    root: path.resolve(__dirname),
  },
};

export default nextConfig;

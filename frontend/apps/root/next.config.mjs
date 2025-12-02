import path from "path";
const nextConfig = {
  experimental:{ externalDir:true },
  webpack:(config)=>{
    config.resolve.alias["shared"]=path.resolve(__dirname,"../../packages/shared");
    return config;
  }
};
export default nextConfig;

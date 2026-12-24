import React from "react";
import CategoryPage from "../CategoryPage.jsx";
export default function FujirebioPage(props) { return <CategoryPage {...props} config={{ title: "Xét nghiệm miễn dịch Fujirebio", mark: "FJ", keys: ["lab", "chem"], brand: "Fujirebio", description: "Dòng thiết bị và giải pháp xét nghiệm miễn dịch Fujirebio trong danh mục VIETMED.", related: [{ title: "Máy xét nghiệm miễn dịch", path: "/collections/mien-dich" }] }} />; }

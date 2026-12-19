"use client";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { Load } from "./api";
export default function Chart({ role }: { role: string }) {
  return (
    <Load path={"analytics/" + role}>
      {(v) => (
        <div className="card">
          <h3>
            ৳{v.revenue} verified revenue · {v.total} visits ·{" "}
            {v.rating ?? "No"} average rating
          </h3>
          {v.monthly.length > 0 && (
            <ResponsiveContainer width="100%" height={230}>
              <BarChart data={v.monthly}>
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="revenue" fill="#0f766e" />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      )}
    </Load>
  );
}

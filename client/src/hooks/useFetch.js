import { useState, useEffect, useCallback } from "react";
import axiosClient from "../api/axiosClient";

export default function useFetch(url, immediate = true) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(immediate);
  const [error, setError] = useState(null);

  const execute = useCallback(async (overrideUrl = url) => {
    setLoading(true);
    setError(null);
    try {
      const res = await axiosClient.get(overrideUrl);
      setData(res.data);
      return res.data;
    } catch (err) {
      setError(err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [url]);

  useEffect(() => {
    if (immediate && url) {
      execute(url).catch(() => {});
    }
  }, [execute, immediate, url]);

  return { data, loading, error, refetch: execute };
}
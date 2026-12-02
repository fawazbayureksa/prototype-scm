"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Camera as CameraIcon, Play, Plus, RefreshCw, Square } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { camerasService } from "@/services/cameras.service";

export function CamerasManager() {
  const queryClient = useQueryClient();
  const [name, setName] = useState("");
  const [source, setSource] = useState("0");
  const [location, setLocation] = useState("");

  const camerasQuery = useQuery({
    queryKey: ["cameras"],
    queryFn: camerasService.list,
  });

  const createMutation = useMutation({
    mutationFn: camerasService.create,
    onSuccess: () => {
      setName("");
      setSource("0");
      setLocation("");
      queryClient.invalidateQueries({ queryKey: ["cameras"] });
    },
  });

  const activateMutation = useMutation({
    mutationFn: camerasService.activate,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["cameras"] });
      queryClient.invalidateQueries({ queryKey: ["monitoring"] });
    },
  });

  const deactivateMutation = useMutation({
    mutationFn: camerasService.deactivate,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["cameras"] });
      queryClient.invalidateQueries({ queryKey: ["monitoring"] });
    },
  });

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !source.trim()) return;
    createMutation.mutate({
      name: name.trim(),
      source: source.trim(),
      location: location.trim() || undefined,
    });
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Register Camera</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="grid gap-3 sm:grid-cols-4">
            <input
              type="text"
              placeholder="Camera name (e.g. Room 101)"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              className="h-9 rounded-md border border-neutral-200 bg-transparent px-3 text-sm dark:border-neutral-800"
            />
            <input
              type="text"
              placeholder="Source (0 or rtsp://...)"
              value={source}
              onChange={(e) => setSource(e.target.value)}
              required
              className="h-9 rounded-md border border-neutral-200 bg-transparent px-3 text-sm dark:border-neutral-800"
            />
            <input
              type="text"
              placeholder="Location (optional)"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="h-9 rounded-md border border-neutral-200 bg-transparent px-3 text-sm dark:border-neutral-800"
            />
            <Button type="submit" disabled={createMutation.isPending}>
              <Plus className="h-4 w-4" />
              {createMutation.isPending ? "Saving..." : "Add Camera"}
            </Button>
          </form>
          {createMutation.isError && (
            <p className="mt-2 text-xs text-red-600">
              {(createMutation.error as Error).message}
            </p>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0">
          <CardTitle className="text-base">Registered Cameras</CardTitle>
          <Button
            variant="outline"
            size="sm"
            onClick={() => camerasQuery.refetch()}
            disabled={camerasQuery.isFetching}
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Refresh
          </Button>
        </CardHeader>
        <CardContent>
          {camerasQuery.isLoading && (
            <p className="text-sm text-neutral-500">Loading cameras...</p>
          )}
          {camerasQuery.isError && (
            <p className="text-sm text-red-600">
              Failed to load cameras: {(camerasQuery.error as Error).message}
            </p>
          )}
          {camerasQuery.data && camerasQuery.data.cameras.length === 0 && (
            <p className="text-sm text-neutral-500">
              No cameras registered yet. Add one above (e.g. source <code>0</code> for local webcam).
            </p>
          )}
          {camerasQuery.data && camerasQuery.data.cameras.length > 0 && (
            <div className="divide-y divide-neutral-200 dark:divide-neutral-800">
              {camerasQuery.data.cameras.map((cam) => (
                <div key={cam.id} className="flex items-center justify-between py-3">
                  <div className="flex items-center gap-3">
                    <CameraIcon className="h-4 w-4 text-neutral-500" />
                    <div>
                      <p className="text-sm font-medium">{cam.name}</p>
                      <p className="text-xs text-neutral-500">
                        Source: <code>{cam.source}</code>
                        {cam.location ? ` · ${cam.location}` : ""}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge>{cam.status}</Badge>
                    {cam.status === "active" ? (
                      <>
                        <Link
                          href="/monitoring"
                          className="text-xs font-medium underline underline-offset-4"
                        >
                          View Stream
                        </Link>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => deactivateMutation.mutate(cam.id)}
                          disabled={deactivateMutation.isPending}
                        >
                          <Square className="h-3.5 w-3.5" />
                          Deactivate
                        </Button>
                      </>
                    ) : (
                      <Button
                        size="sm"
                        onClick={() => activateMutation.mutate(cam.id)}
                        disabled={activateMutation.isPending}
                      >
                        <Play className="h-3.5 w-3.5" />
                        Activate
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
          {camerasQuery.data?.note && (
            <p className="mt-3 text-xs text-neutral-500">{camerasQuery.data.note}</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

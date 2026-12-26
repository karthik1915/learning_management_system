import { useState } from "react";
import { useQuery } from "@tanstack/react-query";

import { DataTable } from "..";
import { Input } from "#/components/ui/input";
import { Button } from "#/components/ui/button";

import { memberInvitesColumn } from "./column";
import { DataTableFilter } from "../data-table-filters";
import { membersFilters } from "./filters-config";
import { useDebouncedValue } from "#/components/hooks/debounce";
import { members } from "#/queries/members/index";
import { InvitesQueryParams } from "@lms/contracts";

export const MemberInvitesTable = () => {
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebouncedValue(search, 400);

  const [filters, setFilters] = useState<InvitesQueryParams>({
    role: undefined,
    page: 1,
    limit: 20,
  });

  const queryParams: InvitesQueryParams = {
    ...filters,
    q: debouncedSearch.trim() || undefined,
  };

  const { data: membersInviteData, status } = useQuery(
    members.invites.list(queryParams),
  );

  const handleFilterChange = (id: string, value: string | undefined) => {
    setFilters((previous) => ({
      ...previous,
      [id]: value,
      page: 1,
    }));
  };

  const handleResetFilters = () => {
    setFilters((previous) => ({
      ...previous,
      page: 1,
    }));
  };

  if (status === "pending") return <p>Loading</p>;
  if (status === "error") return <p>Error</p>;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <Input
          className="max-w-[256px]"
          placeholder="Search members"
          value={search}
          onChange={(event) => {
            setSearch(event.target.value);
            setFilters((previous) => ({ ...previous, page: 1 }));
          }}
        />

        <div className="flex items-center gap-2">
          <DataTableFilter
            filters={membersFilters}
            value={filters}
            onChange={handleFilterChange}
            onReset={handleResetFilters}
          />

          <Button variant="outline" size="sm">
            Columns
          </Button>

          <Button variant="outline" size="sm">
            Export
          </Button>
        </div>
      </div>

      <DataTable
        columns={memberInvitesColumn}
        data={membersInviteData.invites}
      />
    </div>
  );
};

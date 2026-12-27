import { Avatar } from "@/components/avatar";
import { Button } from "@/components/ui/button";
import { Panel } from "@/components/page";

export interface Person {
    id: string;
    name: string;
    email: string;
    role: string;
    /** Cancels an invite that hasn't been accepted. */
    onRevoke?: () => void;
    invited: boolean;
}

const ROLES: Record<string, string> = {
    "org:admin": "Admin",
    "org:member": "Member",
};

const cell = "text-muted-foreground px-4 py-4 text-[15px] sm:px-6";
const heading =
    "text-muted-foreground px-4 py-3.5 text-left text-sm font-medium sm:px-6";

export function TeamTable({ people }: { people: Person[] }) {
    return (
        <Panel className="overflow-hidden">
            <table className="w-full table-fixed">
                <thead className="border-b">
                    <tr>
                        <th scope="col" className={heading}>
                            Name
                        </th>
                        <th
                            scope="col"
                            className={`${heading} hidden w-[30%] lg:table-cell`}
                        >
                            Email
                        </th>
                        <th
                            scope="col"
                            className={`${heading} w-24 sm:w-[15%]`}
                        >
                            Role
                        </th>
                        <th
                            scope="col"
                            className={`${heading} hidden w-52 md:table-cell`}
                        >
                            Status
                        </th>
                    </tr>
                </thead>
                <tbody className="divide-y">
                    {people.map((person, index) => (
                        <tr key={person.id}>
                            <th
                                scope="row"
                                className="px-4 py-4 text-left font-medium sm:px-6"
                            >
                                <span className="flex items-center gap-3.5">
                                    <Avatar
                                        name={person.name || person.email}
                                        index={index}
                                    />
                                    <span className="min-w-0">
                                        <span className="block truncate">
                                            {person.name || person.email}
                                        </span>
                                        {person.name && (
                                            <span className="text-muted-foreground block truncate text-[13px] font-normal lg:hidden">
                                                {person.email}
                                            </span>
                                        )}
                                        <span className="mt-1 block text-[13px] font-normal md:hidden">
                                            <Invite person={person} />
                                        </span>
                                    </span>
                                </span>
                            </th>
                            <td
                                className={`${cell} hidden truncate lg:table-cell`}
                            >
                                {person.name ? person.email : "–"}
                            </td>
                            <td className={cell}>
                                {ROLES[person.role] ??
                                    person.role.replace("org:", "")}
                            </td>
                            <td className={`${cell} hidden md:table-cell`}>
                                {person.invited ? (
                                    <Invite person={person} />
                                ) : (
                                    "Active"
                                )}
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </Panel>
    );
}

function Invite({ person }: { person: Person }) {
    if (!person.invited) return null;
    return (
        <span className="text-muted-foreground flex items-center justify-between gap-2">
            Invited
            {person.onRevoke && (
                <Button
                    variant="ghost"
                    onClick={person.onRevoke}
                    aria-label={`Cancel the invite for ${person.email}`}
                    className="-my-2.5 px-3"
                >
                    Cancel
                </Button>
            )}
        </span>
    );
}

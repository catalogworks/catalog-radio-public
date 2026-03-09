"use client";

import { useState, type JSX } from "react";
import { Heading, Text } from "@/components/ui/Typography";
import { Input } from "@/components/ui/Input";
import { TextArea } from "@/components/ui/TextArea";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from "@/components/ui/Form";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  SingleSelector,
  SingleSelectorContent,
  SingleSelectorInput,
  SingleSelectorItem,
  SingleSelectorList,
  SingleSelectorTrigger,
} from "@/components/pages/Upload/form/fields/payout/SingleSelectorInput";
import { UserResult } from "@/components/pages/Upload/form/fields/payout/UserResult";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/Select";
import {
  MultiSelector,
  MultiSelectorContent,
  MultiSelectorInput,
  MultiSelectorTrigger,
  MultiSelectorList,
  MultiSelectorItem,
} from "@/components/MultiSelectCommand";
import { ChorusComponentContainer } from "@/app/admin/chorus/ChorusComponentContainer";
import { PrismCodeBlock } from "@/app/admin/chorus/PrismCodeBlock";

// Types and dummy data
type Users = {
  id: string;
  name: string;
  handle: string;
  avatar?: string;
};

const dummyUsers: Users[] = [
  {
    id: "0xeb54D707252Ee9E26E6a4073680Bf71154Ce7Ab5",
    name: "John Doe",
    handle: "johndoe",
  },
  {
    id: "0xa34f9ed4828990536a0f58baeccbb3f369891ff9",
    name: "Jane Smith",
    handle: "janesmith",
  },
  {
    id: "0xc78499693145873a47dfcc768aee3a85403c559f",
    name: "Bob Wilson",
    handle: "bobwilson",
  },
];

const DUMMY_OPTIONS: Record<string, string> = {
  PUBLIC: "Public",
  PRIVATE: "Private",
  UNLISTED: "Secret third option",
};

const DUMMY_TAGS: string[] = [
  "Electronic",
  "Rock",
  "Hip Hop",
  "Jazz",
  "Classical",
  "Pop",
  "Metal",
  "Folk",
];

// Form schema
const formSchema = z.object({
  basicInput: z.string().min(1, "Required"),
  textArea: z.string().min(1, "Required"),
  selectOption: z.string().min(1, "Required"),
  user: z.string().optional(),
  tags: z.array(z.string()).min(1, "Select at least one tag"),
});

// Demo components
const SingleSelectorDemo = (): JSX.Element => {
  const [inputValue, setInputValue] = useState("");
  const [selectedUser, setSelectedUser] = useState<Partial<Users> | null>(null);

  return (
    <SingleSelector
      isEmailTaken={false}
      value={selectedUser?.id || ""}
      inputValue={inputValue}
      selectedUser={selectedUser}
      setInputValue={setInputValue}
      setSelectedUser={setSelectedUser}
      onValueChange={(val) =>
        setSelectedUser(dummyUsers.find((user) => user.id === val) ?? null)
      }
    >
      <SingleSelectorTrigger>
        <SingleSelectorInput placeholder="Search and select option" />
      </SingleSelectorTrigger>
      <SingleSelectorContent>
        <SingleSelectorList loading={false} error={null}>
          {dummyUsers.map((user) => (
            <SingleSelectorItem key={user.id} value={user.id} user={user}>
              <UserResult user={user} />
            </SingleSelectorItem>
          ))}
        </SingleSelectorList>
      </SingleSelectorContent>
    </SingleSelector>
  );
};

const SelectDemo = (): JSX.Element => {
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      selectOption: "",
    },
  });

  return (
    <Form {...form}>
      <FormField
        control={form.control}
        name="selectOption"
        render={({ field }) => (
          <FormItem>
            <Select
              onValueChange={field.onChange}
              value={field.value}
              defaultValue={field.value}
            >
              <FormControl>
                <SelectTrigger>
                  <SelectValue placeholder="Select option" />
                </SelectTrigger>
              </FormControl>
              <SelectContent>
                {Object.entries(DUMMY_OPTIONS).map(([key, value]) => (
                  <SelectItem key={key} value={key.toLowerCase()}>
                    <Text variant="text">{value}</Text>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <FormMessage />
          </FormItem>
        )}
      />
    </Form>
  );
};

const MultiSelectorDemo = (): JSX.Element => {
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [tagSearchValue, setTagSearchValue] = useState("");

  const filteredTags = DUMMY_TAGS.filter(
    (tag) =>
      !selectedTags.includes(tag) &&
      tag.toLowerCase().includes(tagSearchValue.toLowerCase()),
  );

  return (
    <MultiSelector
      maxValues={4}
      disableSearch={selectedTags.length >= 4}
      className="h-min"
      onValuesChange={setSelectedTags}
      values={selectedTags}
      onInputChange={setTagSearchValue}
    >
      <MultiSelectorTrigger>
        <MultiSelectorInput
          placeholder="Select up to 4 tags"
          className="hover:cursor-text"
        />
      </MultiSelectorTrigger>
      <MultiSelectorContent>
        <MultiSelectorList>
          {filteredTags.map((tag) => (
            <MultiSelectorItem key={tag} value={tag}>
              {tag}
            </MultiSelectorItem>
          ))}
        </MultiSelectorList>
      </MultiSelectorContent>
    </MultiSelector>
  );
};

export const InputsSection = (): JSX.Element => {
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      basicInput: "",
      textArea: "",
    },
  });

  return (
    <section>
      <Heading as="h2" variant="h3" className="mb-8">
        Inputs
      </Heading>
      <div className="flex flex-col gap-8">
        {/* Basic Input */}
        <ChorusComponentContainer>
          <Heading as="h3" variant="h4">
            Basic Input
          </Heading>
          <Form {...form}>
            <FormField
              control={form.control}
              name="basicInput"
              render={({ field }) => (
                <FormItem>
                  <FormControl>
                    <Input placeholder="Type something..." {...field} />
                  </FormControl>
                </FormItem>
              )}
            />
          </Form>
          <PrismCodeBlock code={`<Input placeholder="Type something..." />`} />
        </ChorusComponentContainer>

        {/* Single Selector Input */}
        <ChorusComponentContainer>
          <Heading as="h3" variant="h4">
            Single Selector Input
          </Heading>
          <SingleSelectorDemo />
          <PrismCodeBlock
            code={`<SingleSelector value={value} onValueChange={handleChange}>
  <SingleSelectorTrigger>
    <SingleSelectorInput placeholder="Search and select option" />
  </SingleSelectorTrigger>
  <SingleSelectorContent>
    <SingleSelectorList>
      <SingleSelectorItem value="example">
        <UserResult user={user} />
      </SingleSelectorItem>
    </SingleSelectorList>
  </SingleSelectorContent>
</SingleSelector>`}
          />
        </ChorusComponentContainer>

        {/* Text Area */}
        <ChorusComponentContainer>
          <Heading as="h3" variant="h4">
            Text Area
          </Heading>
          <Form {...form}>
            <FormField
              control={form.control}
              name="textArea"
              render={({ field }) => (
                <FormItem>
                  <FormControl>
                    <TextArea
                      placeholder="This is a text area component"
                      {...field}
                    />
                  </FormControl>
                </FormItem>
              )}
            />
          </Form>
          <PrismCodeBlock
            code={`<TextArea placeholder="This is a text area component" />`}
          />
        </ChorusComponentContainer>

        {/* Select */}
        <ChorusComponentContainer>
          <Heading as="h3" variant="h4">
            Select
          </Heading>
          <SelectDemo />
          <PrismCodeBlock
            code={`<Select onValueChange={handleChange} value={value}>
  <SelectTrigger>
    <SelectValue placeholder="Select option" />
  </SelectTrigger>
  <SelectContent>
    <SelectItem value="option">Option</SelectItem>
  </SelectContent>
</Select>`}
          />
        </ChorusComponentContainer>

        {/* Multi Select Command */}
        <ChorusComponentContainer>
          <Heading as="h3" variant="h4">
            Multi Select Command
          </Heading>
          <MultiSelectorDemo />
          <PrismCodeBlock
            code={`<MultiSelector values={values} onValuesChange={handleChange}>
  <MultiSelectorTrigger>
    <MultiSelectorInput placeholder="Select up to 4 tags" />
  </MultiSelectorTrigger>
  <MultiSelectorContent>
    <MultiSelectorList>
      <MultiSelectorItem value="tag">Tag</MultiSelectorItem>
    </MultiSelectorList>
  </MultiSelectorContent>
</MultiSelector>`}
          />
        </ChorusComponentContainer>
      </div>
    </section>
  );
};

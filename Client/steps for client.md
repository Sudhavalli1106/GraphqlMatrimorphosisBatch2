npm install @apollo/client graphql cross-fetch

1. @apollo/client
Apollo’s official GraphQL client library used to:

send GraphQL queries/mutations to your server

manage caching, networking, and state in the client

cross-fetch

A lightweight fetch() polyfill for Node.js (because Node does not have fetch by default);
ApolloClient requires a fetch implementation.

ApolloClient

Creates the GraphQL client instance that communicates with your server.

HttpLink

Defines how Apollo connects to a GraphQL endpoint (HTTP POST under the hood).

InMemoryCache

Stores previously fetched results to:

avoid unnecessary network calls

speed up future queries

gql

Used to write GraphQL queries/mutations using template literals with syntax highlighting and validation